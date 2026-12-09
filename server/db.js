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
`);

function parseQuestion(row) {
  if (!row) return null;
  return { ...row, answers: JSON.parse(row.answers) };
}

const q = {
  allQuestions: db.prepare('SELECT * FROM questions ORDER BY id DESC'),
  question: db.prepare('SELECT * FROM questions WHERE id = ?'),
  insertQuestion: db.prepare(
    'INSERT INTO questions (prompt, category, difficulty, answers, source) VALUES (?, ?, ?, ?, ?)'
  ),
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
  divesBetween: db.prepare('SELECT * FROM dives WHERE date >= ? AND date <= ? ORDER BY date'),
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
  answerCounts: db.prepare(`
    SELECT answer_index, COUNT(*) AS n FROM answers
    WHERE question_id = ? AND answer_index >= 0 GROUP BY answer_index`),
  unrecognized: db.prepare(`
    SELECT a.question_id, a.norm, MIN(a.raw) AS raw, COUNT(*) AS n, q.prompt
    FROM answers a JOIN questions q ON q.id = a.question_id
    WHERE a.answer_index = -1 AND a.norm != ''
    GROUP BY a.question_id, a.norm ORDER BY n DESC, a.question_id LIMIT 200`),
  invalidRows: db.prepare(
    'SELECT * FROM answers WHERE question_id = ? AND norm = ? AND answer_index = -1'
  ),
  fixAnswer: db.prepare('UPDATE answers SET answer_index = ?, tier = ?, points = ? WHERE id = ?'),
  dismissUnrecognized: db.prepare(
    "UPDATE answers SET norm = '' WHERE question_id = ? AND norm = ? AND answer_index = -1"
  ),
  questionUses: db.prepare('SELECT COUNT(*) AS n FROM answers WHERE question_id = ?'),
};

module.exports = { db, q, parseQuestion };
