'use strict';

const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const config = require('./config');
const { q, parseQuestion } = require('./db');
const game = require('./game');
const scoring = require('./scoring');
const { generateQuestions, sanitizeQuestion, chatPrompt, expandPrompt, parseAnswerLines, extractJson } = require('./generate');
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
    if (existing.source !== 'sample') continue; // admin-made questions are never touched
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

const sign = (value) => crypto.createHmac('sha256', config.sessionSecret).update(value).digest('hex');

function isAdmin(req) {
  const token = cookies(req).hadmin;
  if (!token || !config.adminPassword) return false;
  const [expires, mac] = token.split('.');
  if (!expires || !mac || Number(expires) < Date.now()) return false;
  const expected = sign(expires);
  return mac.length === expected.length && crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected));
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Log in as admin first.' });
  next();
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
app.post('/api/play/answer', handle((req, res) => {
  const pid = playerId(req, res);
  const { position, answer } = req.body || {};
  return game.submitAnswer(diveKey(req, res, pid), pid, position, answer ?? null);
}));
app.get('/api/play/results', handle((req, res) => {
  const pid = playerId(req, res);
  return game.results(diveKey(req, res, pid), pid);
}));

// ---------- admin API ----------

const loginAttempts = new Map();
app.post('/api/admin/login', handle((req, res) => {
  if (!config.adminPassword) {
    return { error: 'Set ADMIN_PASSWORD on the server to enable the admin panel.', status: 503 };
  }
  const ip = req.ip;
  const recent = (loginAttempts.get(ip) || []).filter((t) => t > Date.now() - 15 * 60 * 1000);
  if (recent.length >= 10) return { error: 'Too many attempts, try again in 15 minutes.', status: 429 };
  const given = sign(String(req.body?.password || ''));
  const wanted = sign(config.adminPassword);
  if (!crypto.timingSafeEqual(Buffer.from(given), Buffer.from(wanted))) {
    loginAttempts.set(ip, [...recent, Date.now()]);
    return { error: 'Wrong password.', status: 401 };
  }
  const expires = String(Date.now() + 7 * 24 * 60 * 60 * 1000);
  setCookie(res, 'hadmin', `${expires}.${sign(expires)}`, 7 * 24 * 60 * 60, req);
  return { ok: true };
}));

app.post('/api/admin/logout', (req, res) => {
  setCookie(res, 'hadmin', '', 0, req);
  res.json({ ok: true });
});

app.get('/api/admin/me', (req, res) => {
  res.json({
    admin: isAdmin(req),
    passwordSet: !!config.adminPassword,
    canGenerate: !!config.anthropicKey,
    judge: !!config.anthropicKey && config.judgeEnabled,
    today: game.today(),
    diveLength: config.diveLength,
  });
});

app.use('/api/admin', requireAdmin);

app.get('/api/admin/questions', handle(() => ({
  questions: q.allQuestions.all().map(parseQuestion).map((x) => ({ ...x, uses: q.questionUses.get(x.id).n })),
})));

app.post('/api/admin/questions', handle((req) => {
  const list = Array.isArray(req.body?.questions) ? req.body.questions : [req.body];
  const ids = [];
  for (const raw of list) {
    const s = sanitizeQuestion(raw);
    const source = ['generated', 'manual'].includes(raw.source) ? raw.source : 'manual';
    ids.push(Number(q.insertQuestion.run(s.prompt, s.category, s.difficulty, JSON.stringify(s.answers), source, s.rule || null).lastInsertRowid));
  }
  return { ids };
}));

app.put('/api/admin/questions/:id', handle((req) => {
  const id = Number(req.params.id);
  const existing = parseQuestion(q.question.get(id));
  if (!existing) return { error: 'Question not found', status: 404 };
  const s = sanitizeQuestion(req.body);
  // Answers already given point at answer positions, so existing answers may not be removed
  // or reordered once a question has been played. New answers can be added at the end.
  if (q.questionUses.get(id).n > 0) {
    const kept = existing.answers.every((a, i) => s.answers[i] && s.answers[i].answer === a.answer);
    if (!kept) {
      return { error: 'This question has been played, so existing answers can only be edited (aliases, weights), not removed or renamed. Add new ones at the end.' };
    }
  }
  q.updateQuestion.run(s.prompt, s.category, s.difficulty, JSON.stringify(s.answers), id);
  return { ok: true };
}));

app.delete('/api/admin/questions/:id', handle((req) => {
  const id = Number(req.params.id);
  if (q.questionUses.get(id).n > 0) return { error: 'This question has been played and can\'t be deleted.' };
  const scheduled = q.divesBetween.all(game.today(), '9999-12-31')
    .filter((d) => JSON.parse(d.question_ids).includes(id));
  if (scheduled.length) return { error: `This question is scheduled on ${scheduled.map((d) => d.date).join(', ')}.` };
  q.deleteQuestion.run(id);
  return { ok: true };
}));

app.post('/api/admin/generate', handle(async (req) => {
  const { topic, difficulty, count } = req.body || {};
  const existing = q.allQuestions.all().map((x) => x.prompt);
  return { questions: await generateQuestions({ topic, difficulty, count, existing }) };
}));

// Without an API key: a prompt to paste into any Claude chat, and the reply is imported.
app.post('/api/admin/chat-prompt', handle((req) => {
  const { topic, difficulty, count } = req.body || {};
  const existing = q.allQuestions.all().map((x) => x.prompt);
  return { text: chatPrompt({ topic, difficulty, count, existing }) };
}));

app.post('/api/admin/import', handle((req) => {
  let list;
  try {
    list = extractJson(String(req.body?.text || ''));
  } catch {
    return { error: 'Could not find a JSON list of questions in what you pasted. Copy Claude\'s whole reply.' };
  }
  const questions = [];
  const skipped = [];
  for (const raw of list) {
    try {
      questions.push(sanitizeQuestion(raw));
    } catch (err) {
      skipped.push(err.message);
    }
  }
  if (!questions.length) return { error: `No usable questions found. ${skipped[0] || ''}` };
  return { questions, skipped };
}));

app.get('/api/admin/questions/:id/expand-prompt', handle((req) => {
  const question = parseQuestion(q.question.get(Number(req.params.id)));
  if (!question) return { error: 'Question not found', status: 404 };
  return { text: expandPrompt(question) };
}));

app.post('/api/admin/questions/:id/expand', handle(async (req) => {
  const question = parseQuestion(q.question.get(Number(req.params.id)));
  if (!question) return { error: 'Question not found', status: 404 };
  if (!config.anthropicKey) return { error: 'No API key set. Use the copy-paste prompt instead.' };
  const { askClaude } = require('./generate');
  const text = await askClaude(expandPrompt(question), 'You are an expert computer scientist. Follow the requested output format exactly.');
  return { lines: parseAnswerLines(text, question) };
}));

app.post('/api/admin/parse-answer-lines', handle((req) => {
  const question = parseQuestion(q.question.get(Number(req.body?.questionId)));
  if (!question) return { error: 'Question not found', status: 404 };
  return { lines: parseAnswerLines(String(req.body?.text || ''), question) };
}));

app.get('/api/admin/claude-added', handle(() => ({ items: q.claudeAdded.all() })));

app.get('/api/admin/dives', handle((req) => {
  const from = game.isDate(req.query.from) ? req.query.from : game.addDays(game.today(), -7);
  const to = game.isDate(req.query.to) ? req.query.to : game.addDays(game.today(), 21);
  return {
    today: game.today(),
    dives: q.divesBetween.all(from, to).map((d) => ({
      date: d.date,
      auto: !!d.auto,
      questionIds: JSON.parse(d.question_ids),
      plays: q.startedOn.get(d.date).n,
    })),
  };
}));

app.get('/api/admin/dives/:date/suggest', handle((req) => {
  if (!game.isDate(req.params.date)) return { error: 'Bad date' };
  return { questionIds: game.suggestDive(req.params.date) };
}));

app.put('/api/admin/dives/:date', handle((req) => {
  const { date } = req.params;
  if (!game.isDate(date)) return { error: 'Bad date' };
  const ids = (req.body?.questionIds || []).map(Number);
  if (ids.length !== config.diveLength) return { error: `A dive needs exactly ${config.diveLength} questions.` };
  if (new Set(ids).size !== ids.length) return { error: 'A question can only be in a dive once.' };
  if (ids.some((id) => !q.question.get(id))) return { error: 'Unknown question in the dive.' };
  const started = q.startedOn.get(date).n;
  if (started > 0 && !req.body.force) {
    return { error: `${started} player(s) already started this dive. Changing it would mix up their scores.`, needsForce: true, status: 409 };
  }
  q.upsertDive.run(date, JSON.stringify(ids), 0);
  return { ok: true };
}));

app.delete('/api/admin/dives/:date', handle((req) => {
  const { date } = req.params;
  if (date <= game.today()) return { error: 'Only future dives can be cleared.' };
  q.deleteDive.run(date);
  return { ok: true };
}));

app.get('/api/admin/stats/:date', handle((req) => {
  const { date } = req.params;
  if (!game.isDate(date)) return { error: 'Bad date' };
  const dive = q.dive.get(date) ? game.getDive(date) : null;
  const summary = q.playsOn.get(date);
  return {
    date,
    players: summary.n,
    average: summary.avg ? Math.round(summary.avg) : 0,
    best: summary.best || 0,
    questions: dive
      ? dive.questions.map((x) => ({
          id: x.id,
          prompt: x.prompt,
          top: game.answerStats(x).filter((s) => s.count > 0).sort((a, b) => b.count - a.count).slice(0, 8),
        }))
      : [],
  };
}));

app.get('/api/admin/unrecognized', handle(() => ({ items: game.unrecognized() })));

app.post('/api/admin/unrecognized/accept', handle((req) => {
  const { questionId, norm, answer, aliasOf } = req.body || {};
  return game.acceptUnrecognized(Number(questionId), String(norm), {
    answer,
    aliasOf: aliasOf === null || aliasOf === undefined || aliasOf === '' ? null : Number(aliasOf),
  });
}));

app.post('/api/admin/unrecognized/dismiss', handle((req) => {
  const { questionId, norm } = req.body || {};
  q.dismissMisses.run(Number(questionId), String(norm));
  return { ok: true };
}));

// ---------- pages ----------

const pub = path.join(__dirname, '..', 'public');
app.use(express.static(pub, { extensions: ['html'] }));
app.get('/admin', (req, res) => res.sendFile(path.join(pub, 'admin.html')));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`${config.gameName} running on http://localhost:${config.port}`);
    if (!config.adminPassword) console.log('Admin panel disabled: set ADMIN_PASSWORD to enable it.');
    if (!config.anthropicKey) console.log('Question generation disabled: set ANTHROPIC_API_KEY to enable it.');
  });
}

module.exports = app;
