'use strict';

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const config = require('./config');

const db = new DatabaseSync(path.resolve(config.dbPath));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS questions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    prompt      TEXT NOT NULL,
    category    TEXT NOT NULL DEFAULT 'General',
    difficulty  TEXT NOT NULL DEFAULT 'medium',
    answers     TEXT NOT NULL,            -- JSON: [{answer, aliases:[], weight}]
    source      TEXT NOT NULL DEFAULT 'manual',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dives (
    date         TEXT PRIMARY KEY,        -- YYYY-MM-DD in the game timezone
    question_ids TEXT NOT NULL,           -- JSON array of 7 ids, in order
    auto         INTEGER NOT NULL DEFAULT 0,
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS plays (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    date        TEXT NOT NULL,
    player_id   TEXT NOT NULL,
    position    INTEGER NOT NULL DEFAULT 0,   -- index of the current question
    shown_at    INTEGER,                      -- ms timestamp the current question was shown
    score       INTEGER NOT NULL DEFAULT 0,
    finished    INTEGER NOT NULL DEFAULT 0,
    started_at  TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (date, player_id)
  );

  CREATE TABLE IF NOT EXISTS answers (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    play_id       INTEGER NOT NULL REFERENCES plays(id) ON DELETE CASCADE,
    question_id   INTEGER NOT NULL,
    position      INTEGER NOT NULL,
    raw           TEXT NOT NULL,
    norm          TEXT NOT NULL,
    answer_index  INTEGER NOT NULL,             -- -1 when not accepted
    tier          TEXT NOT NULL,
    points        INTEGER NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (play_id, position)
  );

  CREATE INDEX IF NOT EXISTS answers_by_question ON answers (question_id, answer_index);

  -- Answers a player tried that were not accepted (they could try again).
  CREATE TABLE IF NOT EXISTS misses (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    play_id      INTEGER NOT NULL REFERENCES plays(id) ON DELETE CASCADE,
    question_id  INTEGER NOT NULL,
    raw          TEXT NOT NULL,
    norm         TEXT NOT NULL,
    dismissed    INTEGER NOT NULL DEFAULT 0,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS misses_by_question ON misses (question_id, norm);

  -- Claude's verdicts on answers that weren't on the list, so each is judged once.
  CREATE TABLE IF NOT EXISTS judgments (
    question_id  INTEGER NOT NULL,
    norm         TEXT NOT NULL,
    valid        INTEGER NOT NULL,
    canonical    TEXT,
    reason       TEXT,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (question_id, norm)
  );
`);

// Columns added after the first release.
const cols = db.prepare('PRAGMA table_info(questions)').all().map((c) => c.name);
if (!cols.includes('rule')) db.exec('ALTER TABLE questions ADD COLUMN rule TEXT');

function parseQuestion(row) {
  if (!row) return null;
  return { ...row, answers: JSON.parse(row.answers) };
}

const q = {
  allQuestions: db.prepare("SELECT * FROM questions WHERE source != 'retired' ORDER BY id DESC"),
  sampleQuestions: db.prepare("SELECT id, prompt FROM questions WHERE source = 'sample'"),
  retireQuestion: db.prepare("UPDATE questions SET source = 'retired' WHERE id = ?"),
  setCategory: db.prepare('UPDATE questions SET category = ? WHERE id = ?'),
  question: db.prepare('SELECT * FROM questions WHERE id = ?'),
  insertQuestion: db.prepare(
    'INSERT INTO questions (prompt, category, difficulty, answers, source, rule) VALUES (?, ?, ?, ?, ?, ?)'
  ),
  questionByPrompt: db.prepare('SELECT id FROM questions WHERE prompt = ?'),
  updateQuestion: db.prepare(
    'UPDATE questions SET prompt = ?, category = ?, difficulty = ?, answers = ? WHERE id = ?'
  ),
  deleteQuestion: db.prepare('DELETE FROM questions WHERE id = ?'),
  countQuestions: db.prepare('SELECT COUNT(*) AS n FROM questions'),

  dive: db.prepare('SELECT * FROM dives WHERE date = ?'),
  upsertDive: db.prepare(`
    INSERT INTO dives (date, question_ids, auto, updated_at) VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(date) DO UPDATE SET question_ids = excluded.question_ids, auto = excluded.auto,
      updated_at = excluded.updated_at`),
  deleteDive: db.prepare('DELETE FROM dives WHERE date = ?'),
  divesBetween: db.prepare("SELECT * FROM dives WHERE date >= ? AND date <= ? AND date NOT LIKE 'P-%' ORDER BY date"),
  recentDives: db.prepare('SELECT question_ids FROM dives WHERE date >= ? AND date < ?'),

  play: db.prepare('SELECT * FROM plays WHERE date = ? AND player_id = ?'),
  playById: db.prepare('SELECT * FROM plays WHERE id = ?'),
  insertPlay: db.prepare('INSERT INTO plays (date, player_id) VALUES (?, ?)'),
  showQuestion: db.prepare('UPDATE plays SET shown_at = ? WHERE id = ?'),
  advancePlay: db.prepare(
    'UPDATE plays SET position = position + 1, shown_at = NULL, score = score + ?, finished = ? WHERE id = ?'
  ),
  playsOn: db.prepare('SELECT COUNT(*) AS n, AVG(score) AS avg, MAX(score) AS best FROM plays WHERE date = ? AND finished = 1'),
  startedOn: db.prepare('SELECT COUNT(*) AS n FROM plays WHERE date = ?'),
  scoresOn:db.prepare('SELECT score FROM plays WHERE date = ? AND finished = 1'),
  addScore: db.prepare('UPDATE plays SET score = score + ? WHERE id = ?'),

  insertAnswer: db.prepare(`
    INSERT INTO answers (play_id, question_id, position, raw, norm, answer_index, tier, points)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
  answersForPlay: db.prepare('SELECT * FROM answers WHERE play_id = ? ORDER BY position'),
  countAnswer: db.prepare(
    'SELECT COUNT(*) AS n FROM answers WHERE question_id = ? AND answer_index = ?'
  ),
  countValid: db.prepare(
    'SELECT COUNT(*) AS n FROM answers WHERE question_id = ? AND answer_index >= 0'
  ),
  // Only daily dives count towards rarity; practice dives (date 'P-...') don't.
  answerCounts: db.prepare(`
    SELECT a.answer_index, COUNT(*) AS n FROM answers a JOIN plays p ON p.id = a.play_id
    WHERE a.question_id = ? AND a.answer_index >= 0 AND p.date NOT LIKE 'P-%' GROUP BY a.answer_index`),
  insertMiss: db.prepare('INSERT INTO misses (play_id, question_id, raw, norm) VALUES (?, ?, ?, ?)'),
  unrecognized: db.prepare(`
    SELECT m.question_id, m.norm, MIN(m.raw) AS raw, COUNT(*) AS n, q.prompt,
      j.valid AS judged_valid, j.reason AS judged_reason
    FROM misses m JOIN questions q ON q.id = m.question_id
    LEFT JOIN judgments j ON j.question_id = m.question_id AND j.norm = m.norm
    WHERE m.dismissed = 0 AND m.norm != ''
    GROUP BY m.question_id, m.norm ORDER BY n DESC, m.question_id LIMIT 300`),
  dismissMisses: db.prepare('UPDATE misses SET dismissed = 1 WHERE question_id = ? AND norm = ?'),
  judgment: db.prepare('SELECT * FROM judgments WHERE question_id = ? AND norm = ?'),
  saveJudgment: db.prepare(`
    INSERT OR REPLACE INTO judgments (question_id, norm, valid, canonical, reason) VALUES (?, ?, ?, ?, ?)`),
  claudeAdded: db.prepare(`SELECT question_id, norm, canonical, reason, created_at FROM judgments
    WHERE valid = 1 ORDER BY created_at DESC LIMIT 200`),
  setAnswers: db.prepare('UPDATE questions SET answers = ? WHERE id = ?'),
  questionUses: db.prepare('SELECT COUNT(*) AS n FROM answers WHERE question_id = ?'),
};

module.exports = { db, q, parseQuestion };
