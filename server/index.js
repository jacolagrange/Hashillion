'use strict';

const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const config = require('./config');
const { db, q, parseQuestion } = require('./db');
const game = require('./game');
const scoring = require('./scoring');
const { sanitizeQuestion } = require('./questions');
const seed = require('../data/seed-questions');

// Load the sample questions: all of them on the first start, and any new ones
// (by prompt) after an update, so pulling new questions needs no database reset.
{
  let added = 0;
  let updated = 0;
  for (const raw of seed) {
    const s = sanitizeQuestion(raw);
    const row = q.questionByPrompt.get(raw.prompt);
    if (!row) {
      q.insertQuestion.run(s.prompt, s.category, s.difficulty, JSON.stringify(s.answers), 'sample', s.rule || null);
      added++;
      continue;
    }
    // Existing sample question: merge in new answers and updated aliases, weights,
    // explanations and the pin. Existing answers keep their position, because
    // answers players already gave point at it.
    const existing = parseQuestion(q.question.get(row.id));
    if (existing.source !== 'sample') continue; // questions you added to your own database are never touched
    if (existing.category !== s.category) q.setCategory.run(s.category, row.id);
    const merged = existing.answers.map((a) => ({ ...a }));
    for (const a of merged) delete a.pinned;
    for (const fresh of s.answers) {
      const old = merged.find((a) => a.answer === fresh.answer);
      if (old) {
        old.aliases = [...new Set([...(old.aliases || []), ...fresh.aliases])];
        old.weight = fresh.weight;
        if (fresh.info) old.info = fresh.info;
        if (fresh.pinned) old.pinned = true;
      } else {
        merged.push(fresh);
      }
    }
    const before = JSON.stringify(existing.answers);
    const after = JSON.stringify(merged);
    if (before !== after) {
      q.setAnswers.run(after, row.id);
      updated++;
    }
  }
  // Sample questions that were removed from data/ stop being used (old results still work).
  const prompts = new Set(seed.map((x) => x.prompt));
  for (const row of q.sampleQuestions.all()) if (!prompts.has(row.prompt)) q.retireQuestion.run(row.id);
  // Today's and future daily dives are recomputed from the current questions unless
  // someone already started playing them, so everyone on this version gets the same dive.
  db.prepare("DELETE FROM dives WHERE date NOT LIKE 'P-%' AND date >= ? AND date NOT IN (SELECT date FROM plays)").run(game.today());
  if (added) console.log(`Loaded ${added} new sample questions.`);
  if (updated) console.log(`Updated ${updated} sample questions with new answers.`);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// ---------- cookies ----------

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function setCookie(res, name, value, maxAgeSeconds, req) {
  const secure = req.secure ? '; Secure' : '';
  res.append(
    'Set-Cookie',
    `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax${secure}`
  );
}

/** Anonymous player id, kept in a cookie for a year. */
function playerId(req, res) {
  let id = cookies(req).hid;
  if (!id || !/^[a-f0-9]{32}$/.test(id)) {
    id = crypto.randomBytes(16).toString('hex');
    setCookie(res, 'hid', id, 60 * 60 * 24 * 365, req);
  }
  return id;
}

// Wrap handlers so thrown errors become JSON responses.
const handle = (fn) => async (req, res) => {
  try {
    const out = await fn(req, res);
    if (out && out.error) return res.status(out.status || 400).json(out);
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
};

// ---------- public game API ----------

app.get('/api/config', (req, res) => {
  res.json({
    gameName: config.gameName,
    diveLength: config.diveLength,
    secondsPerQuestion: config.secondsPerQuestion,
    timezone: config.timezone,
    tiers: [...scoring.TIERS.map(({ id, name, label, points }) => ({ id, name, label, points })),
      { id: scoring.INVALID.id, name: scoring.INVALID.name, label: scoring.INVALID.label, points: 0 }],
    levels: scoring.LEVELS,
  });
});

app.get('/api/today', handle((req, res) => game.status(game.today(), playerId(req, res))));

/** Which dive a request is about: today's daily dive, or one of the player's practice dives. */
function diveKey(req, res, pid) {
  const requested = req.body?.dive || req.query.dive;
  if (requested && game.practiceOwner(String(requested), pid)) return String(requested);
  return game.today();
}

app.get('/api/topics', handle(() => game.topics()));
app.post('/api/practice/new', handle((req, res) => game.newPractice(playerId(req, res), req.body?.topics)));
app.post('/api/play/next', handle((req, res) => {
  const pid = playerId(req, res);
  return game.nextQuestion(diveKey(req, res, pid), pid);
}));
// "Missing an answer?": checks whether the game already accepts it, otherwise
// returns a pre-filled GitHub issue for the maintainer to approve.
app.post('/api/suggest', handle((req, res) => {
  const prompt = String(req.body?.prompt || '');
  const text = String(req.body?.answer || '').trim().slice(0, 120);
  const note = String(req.body?.note || '').trim().slice(0, 500);
  const row = q.questionByPrompt.get(prompt);
  if (!row || !text) return res.status(400).json({ error: 'Type the answer you think is missing.' });
  const question = parseQuestion(q.question.get(row.id));
  const i = scoring.matchAnswer(text, question.answers, question.prompt);
  if (i >= 0) return res.json({ known: question.answers[i].answer });
  const title = `Answer suggestion: ${text} → ${prompt}`;
  const body = [
    '### Question', prompt, '', '### Suggested answer', text, '', '### Note', note || '_none_', '',
    '<!-- hashillion-suggestion -->',
    '---',
    '_Maintainer: reply `/o1 <explanation>`, `/logn`, `/nlogn`, `/n2`, `/2n`, `/nfact` or `/reject`._',
  ].join('\n');
  const url = `https://github.com/${config.repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  res.json({ url });
}));

app.post('/api/play/answer', handle((req, res) => {
  const pid = playerId(req, res);
  const { position, answer } = req.body || {};
  return game.submitAnswer(diveKey(req, res, pid), pid, position, answer ?? null);
}));
app.get('/api/play/results', handle((req, res) => {
  const pid = playerId(req, res);
  return game.results(diveKey(req, res, pid), pid);
}));

// ---------- pages ----------

const pub = path.join(__dirname, '..', 'public');
app.use(express.static(pub, { extensions: ['html'] }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`${config.gameName} running on http://localhost:${config.port}`);
  });
}

module.exports = app;
