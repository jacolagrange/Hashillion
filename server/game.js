'use strict';

const config = require('./config');
const { db, q, parseQuestion } = require('./db');
const scoring = require('./scoring');

/** Today's date (YYYY-MM-DD) in the game timezone. */
function today(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function addDays(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function isDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

/** Small deterministic PRNG so an auto-picked dive is the same for everyone. */
function seededRandom(seedText) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Suggest questions for a date: prefers questions not used in the 30 days before,
 * and spreads them over different categories.
 */
function suggestDive(date) {
  const all = q.allQuestions.all().map(parseQuestion);
  const recent = new Set();
  for (const row of q.recentDives.all(addDays(date, -30), date)) {
    for (const id of JSON.parse(row.question_ids)) recent.add(id);
  }
  const rand = seededRandom(`hashillion:${date}`);
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fresh = shuffle(all.filter((x) => !recent.has(x.id)));
  const used = shuffle(all.filter((x) => recent.has(x.id)));
  const picked = [];
  const cats = new Set();
  // First pass: one per category, from unused questions.
  for (const x of fresh) {
    if (picked.length >= config.diveLength) break;
    if (!cats.has(x.category)) {
      picked.push(x);
      cats.add(x.category);
    }
  }
  for (const x of [...fresh, ...used]) {
    if (picked.length >= config.diveLength) break;
    if (!picked.includes(x)) picked.push(x);
  }
  // Easy questions first, hard last.
  const order = { easy: 0, medium: 1, hard: 2 };
  picked.sort((a, b) => (order[a.difficulty] ?? 1) - (order[b.difficulty] ?? 1));
  return picked.map((x) => x.id);
}

/** The dive for a date. If the admin didn't choose one, one is picked and saved. */
function getDive(date) {
  let row = q.dive.get(date);
  if (!row) {
    const ids = suggestDive(date);
    if (ids.length < config.diveLength) return null;
    q.upsertDive.run(date, JSON.stringify(ids), 1);
    row = q.dive.get(date);
  }
  const ids = JSON.parse(row.question_ids);
  const questions = ids.map((id) => parseQuestion(q.question.get(id))).filter(Boolean);
  return { date, auto: !!row.auto, questions };
}

/** Dive number: days since the first dive ever, starting at #1. */
function diveNumber(date) {
  const first = db.prepare('SELECT MIN(date) AS d FROM dives').get().d || date;
  return Math.round((Date.parse(date) - Date.parse(first)) / 86400000) + 1;
}

/** Share and count per accepted answer of a question, blending priors and real answers. */
function answerStats(question) {
  const counts = new Map(q.answerCounts.all(question.id).map((r) => [r.answer_index, r.n]));
  const total = [...counts.values()].reduce((s, n) => s + n, 0);
  const totalWeight = question.answers.reduce((s, a) => s + a.weight, 0);
  return question.answers.map((a, i) => {
    const count = counts.get(i) || 0;
    const share = scoring.shareOf(a.weight, totalWeight, count, total);
    return { index: i, answer: a.answer, count, share, tier: scoring.tierFor(share).id };
  });
}

/** Score a typed answer against a question, using everyone else's answers so far. */
function scoreAnswer(question, raw) {
  const index = scoring.matchAnswer(raw, question.answers);
  if (index < 0) return { index, tier: scoring.INVALID, share: null };
  const totalWeight = question.answers.reduce((s, a) => s + a.weight, 0);
  const count = q.countAnswer.get(question.id, index).n;
  const total = q.countValid.get(question.id).n;
  const share = scoring.shareOf(question.answers[index].weight, totalWeight, count, total);
  return { index, tier: scoring.tierFor(share), share };
}

function getOrCreatePlay(date, playerId) {
  let play = q.play.get(date, playerId);
  if (!play) {
    q.insertPlay.run(date, playerId);
    play = q.play.get(date, playerId);
  }
  return play;
}

/** Record an answer (or a timeout when raw is null) and move the play forward. */
const recordAnswer = (play, question, raw) => {
  const text = raw == null ? '' : String(raw).slice(0, 100);
  const result = text ? scoreAnswer(question, text) : { index: -1, tier: scoring.INVALID, share: null };
  const last = play.position + 1 >= config.diveLength;
  db.exec('BEGIN');
  try {
    q.insertAnswer.run(
      play.id, question.id, play.position, text, scoring.normalize(text),
      result.index, result.tier.id, result.tier.points
    );
    q.advancePlay.run(result.tier.points, last ? 1 : 0, play.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { ...result, timedOut: !text, finished: last };
};

function secondsLeft(play, now = Date.now()) {
  if (!play.shown_at) return config.secondsPerQuestion;
  return config.secondsPerQuestion - (now - play.shown_at) / 1000;
}

/** If the current question's time ran out (e.g. the player closed the tab), record a timeout. */
function expireIfNeeded(play, dive) {
  let current = play;
  while (!current.finished && current.shown_at && secondsLeft(current) < -config.graceSeconds) {
    recordAnswer(current, dive.questions[current.position], null);
    current = q.playById.get(current.id);
  }
  return current;
}

/** The question the player is on, starting its timer if it hasn't started yet. */
function nextQuestion(date, playerId) {
  const dive = getDive(date);
  if (!dive) return { error: 'No dive is available today.' };
  let play = expireIfNeeded(getOrCreatePlay(date, playerId), dive);
  if (play.finished) return { finished: true };
  if (!play.shown_at) {
    q.showQuestion.run(Date.now(), play.id);
    play = q.playById.get(play.id);
  }
  const question = dive.questions[play.position];
  return {
    finished: false,
    position: play.position,
    total: config.diveLength,
    score: play.score,
    prompt: question.prompt,
    category: question.category,
    difficulty: question.difficulty,
    secondsLeft: Math.max(0, secondsLeft(play)),
  };
}

function submitAnswer(date, playerId, position, raw) {
  const dive = getDive(date);
  if (!dive) return { error: 'No dive is available today.' };
  let play = q.play.get(date, playerId);
  if (!play) return { error: 'Start the dive first.' };
  play = expireIfNeeded(play, dive);
  if (play.finished) return { error: 'You already finished today\'s dive.', finished: true };
  if (play.position !== Number(position) || !play.shown_at) {
    return { error: 'That question is no longer active.', stale: true };
  }
  const question = dive.questions[play.position];
  const timedOut = secondsLeft(play) < -config.graceSeconds;
  const result = recordAnswer(play, question, timedOut ? null : raw);
  const stats = answerStats(question).sort((a, b) => b.share - a.share);
  return {
    timedOut: result.timedOut,
    finished: result.finished,
    points: result.tier.points,
    tier: result.tier.id,
    matched: result.index >= 0 ? question.answers[result.index].answer : null,
    sharePct: result.share == null ? null : Math.round(result.share * 1000) / 10,
    popular: stats.slice(0, 3).map((s) => s.answer),
    score: q.playById.get(play.id).score,
  };
}

function results(date, playerId) {
  const dive = getDive(date);
  const play = dive && q.play.get(date, playerId);
  if (!play || !play.finished) return { error: 'Finish the dive to see your results.' };
  const rows = q.answersForPlay.all(play.id);
  const scores = q.scoresOn.all(date).map((r) => r.score);
  const beaten = scores.filter((s) => s < play.score).length;
  const percentile = scores.length > 1 ? Math.round((beaten / (scores.length - 1)) * 100) : 100;
  return {
    date,
    number: diveNumber(date),
    score: play.score,
    max: config.diveLength * 100,
    level: scoring.levelFor(play.score).name,
    players: scores.length,
    percentile,
    questions: dive.questions.map((question, i) => {
      const row = rows.find((r) => r.position === i);
      const stats = answerStats(question);
      const byShare = [...stats].sort((a, b) => b.share - a.share);
      const rare = byShare.filter((s) => s.tier === 'o1' || s.tier === 'ologn');
      return {
        prompt: question.prompt,
        category: question.category,
        yourAnswer: row ? row.raw : '',
        matched: row && row.answer_index >= 0 ? question.answers[row.answer_index].answer : null,
        tier: row ? row.tier : 'invalid',
        points: row ? row.points : 0,
        popular: byShare.slice(0, 5).map((s) => ({ answer: s.answer, pct: Math.round(s.share * 1000) / 10 })),
        rare: rare.slice(-12).reverse().map((s) => s.answer),
        totalAnswers: question.answers.length,
      };
    }),
  };
}

function status(date, playerId) {
  const play = q.play.get(date, playerId);
  return {
    date,
    number: diveNumber(date),
    started: !!play,
    finished: !!play?.finished,
    position: play?.position ?? 0,
  };
}

/** Admin: accept a previously unrecognized answer, and give points to players who typed it. */
function acceptUnrecognized(questionId, norm, { answer, aliasOf }) {
  const question = parseQuestion(q.question.get(questionId));
  if (!question) throw new Error('Question not found');
  const rows = q.invalidRows.all(questionId, norm);
  if (!rows.length) throw new Error('Nothing to accept');
  let index;
  if (Number.isInteger(aliasOf) && question.answers[aliasOf]) {
    index = aliasOf;
    const a = question.answers[index];
    a.aliases = [...new Set([...(a.aliases || []), String(answer || rows[0].raw).trim()])];
  } else {
    question.answers.push({ answer: String(answer || rows[0].raw).trim().slice(0, 80), aliases: [], weight: 1 });
    index = question.answers.length - 1;
  }
  db.exec('BEGIN');
  try {
    q.updateQuestion.run(question.prompt, question.category, question.difficulty, JSON.stringify(question.answers), questionId);
    const stats = answerStats(question)[index];
    const tier = scoring.TIERS.find((t) => t.id === stats.tier);
    for (const row of rows) {
      q.fixAnswer.run(index, tier.id, tier.points, row.id);
      q.addScore.run(tier.points, row.play_id);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { updated: rows.length };
}

module.exports = {
  today,
  addDays,
  isDate,
  suggestDive,
  getDive,
  diveNumber,
  answerStats,
  scoreAnswer,
  nextQuestion,
  submitAnswer,
  results,
  status,
  acceptUnrecognized,
};
