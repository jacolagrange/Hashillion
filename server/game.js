'use strict';

const config = require('./config');
const { db, q, parseQuestion } = require('./db');
const scoring = require('./scoring');
const { judgeAnswer } = require('./judge');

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

/** Practice dives use keys like "P-<player prefix>-<random>" instead of a date. */
function isPractice(key) {
  return typeof key === 'string' && key.startsWith('P-');
}

/** A practice dive key belongs to the player whose id it starts with. */
function practiceOwner(key, playerId) {
  return isPractice(key) && /^P-[a-f0-9]{8}-[a-f0-9]{12}$/.test(key) && key.slice(2, 10) === playerId.slice(0, 8);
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

/** First daily dive (#1). Dive numbers and the schedule count days from here. */
const EPOCH = '2026-12-09';

/**
 * The questions for a date. Depends only on the date and the questions in data/,
 * so everyone on the same version of the repo gets the same dive on the same day.
 * Questions are walked through in a shuffled cycle, so none repeats until all were used.
 */
function suggestDive(date) {
  const all = q.allQuestions.all().map(parseQuestion).sort((a, b) => (a.prompt < b.prompt ? -1 : a.prompt > b.prompt ? 1 : 0));
  const n = all.length;
  const len = config.diveLength;
  if (n < len) return all.map((x) => x.id);
  const day = Math.round((Date.parse(date) - Date.parse(EPOCH)) / 86400000);
  const rounds = new Map();
  const order = (round) => {
    if (!rounds.has(round)) {
      const rand = seededRandom(`hashillion:round:${round}`);
      const perm = [...all.keys()];
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [perm[i], perm[j]] = [perm[j], perm[i]];
      }
      rounds.set(round, perm);
    }
    return rounds.get(round);
  };
  const picked = [];
  for (let k = day * len; picked.length < len; k++) {
    const round = Math.floor(k / n);
    const x = all[order(round)[k - round * n]];
    if (!picked.includes(x)) picked.push(x);
  }
  // Easy questions first, hard last.
  const rank = { easy: 0, medium: 1, hard: 2 };
  picked.sort((a, b) => (rank[a.difficulty] ?? 1) - (rank[b.difficulty] ?? 1));
  return picked.map((x) => x.id);
}

/** The dive for a date. One is picked and saved. */
function getDive(date) {
  let row = q.dive.get(date);
  if (!row && isPractice(date)) return null;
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

/** Dive number: days since the first dive, starting at #1. Same for everyone. */
function diveNumber(date) {
  if (isPractice(date)) return 0;
  return Math.round((Date.parse(date) - Date.parse(EPOCH)) / 86400000) + 1;
}

/** Stable pseudo-random number per question and answer, to break ties fairly. */
function tieBreak(questionId, answer) {
  let h = 2166136261;
  for (const c of `${questionId}:${answer}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Share, count and tier of every accepted answer of a question.
 * Answers are ranked from most to least common (real answers blended with the
 * popularity priors). The pinned answer, or else the rarest, is the only O(1);
 * the rest are split into tiers by rank.
 */
function answerStats(question) {
  const counts = new Map(q.answerCounts.all(question.id).map((r) => [r.answer_index, r.n]));
  const total = [...counts.values()].reduce((s, n) => s + n, 0);
  const totalWeight = question.answers.reduce((s, a) => s + a.weight, 0);
  const stats = question.answers.map((a, i) => {
    const count = counts.get(i) || 0;
    const share = scoring.shareOf(a.weight, totalWeight, count, total);
    return { index: i, answer: a.answer, count, share, weight: a.weight, tier: null };
  });
  const order = [...stats].sort((x, y) => (y.share - x.share) || (y.weight - x.weight)
    || (tieBreak(question.id, x.answer) - tieBreak(question.id, y.answer)));
  let pinnedIdx = question.answers.findIndex((a) => a.pinned);
  if (pinnedIdx < 0 && order.length) pinnedIdx = order[order.length - 1].index;
  const ranked = order.filter((x) => x.index !== pinnedIdx);
  const tiers = scoring.rankTiers(ranked.length);
  ranked.forEach((x, r) => { x.tier = tiers[r]; });
  if (pinnedIdx >= 0) stats[pinnedIdx].tier = 'o1';
  return stats;
}

const tierInfo = (id) => scoring.TIERS.find((t) => t.id === id);

/** Score a typed answer against a question, using everyone else's answers so far. */
function scoreAnswer(question, raw) {
  const index = scoring.matchAnswer(raw, question.answers, question.prompt);
  if (index < 0) return { index, tier: scoring.INVALID, share: null };
  const s = answerStats(question)[index];
  return { index, tier: tierInfo(s.tier), share: s.share };
}

function getOrCreatePlay(date, playerId) {
  let play = q.play.get(date, playerId);
  if (!play) {
    q.insertPlay.run(date, playerId);
    play = q.play.get(date, playerId);
  }
  return play;
}

/** Lock in an accepted answer (or a timeout when raw is null) and move the play forward. */
const recordAnswer = (play, question, raw, result) => {
  const text = raw == null ? '' : String(raw).slice(0, 100);
  const r = text && result ? result : { index: -1, tier: scoring.INVALID, share: null };
  const last = play.position + 1 >= config.diveLength;
  db.exec('BEGIN');
  try {
    q.insertAnswer.run(
      play.id, question.id, play.position, text, scoring.normalize(text),
      r.index, r.tier.id, r.tier.points
    );
    q.advancePlay.run(r.tier.points, last ? 1 : 0, play.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { ...r, timedOut: !text || !result, finished: last };
};

/**
 * Add an answer to a question's accepted list (or an alias to an existing answer).
 * Re-reads the question first so concurrent additions are not lost.
 */
function addAnswer(questionId, { answer, alias, aliasOf }) {
  const fresh = parseQuestion(q.question.get(questionId));
  if (!fresh) throw new Error('Question not found');
  const text = String(answer || '').trim().slice(0, 80);
  if (!text) throw new Error('Empty answer');
  // Already accepted (e.g. two players had the same new answer at once)?
  const existing = scoring.matchAnswer(text, fresh.answers, fresh.prompt);
  if (existing >= 0 && !Number.isInteger(aliasOf)) return { question: fresh, index: existing };
  let index;
  if (Number.isInteger(aliasOf) && fresh.answers[aliasOf]) {
    index = aliasOf;
    const a = fresh.answers[index];
    a.aliases = [...new Set([...(a.aliases || []), text])];
  } else {
    fresh.answers.push({ answer: text, aliases: alias && alias !== text ? [String(alias).slice(0, 80)] : [], weight: 0.3 });
    index = fresh.answers.length - 1;
  }
  q.setAnswers.run(JSON.stringify(fresh.answers), questionId);
  return { question: fresh, index };
}

/**
 * For an answer that isn't on the list: ask Claude (if configured), once per distinct
 * answer. If Claude says it's correct, it's added to the list for everyone.
 * Returns the updated question, or null when it stays unrecognized.
 */
async function refereeAnswer(question, raw) {
  if (!config.judgeEnabled || !config.anthropicKey) return null;
  const norm = scoring.normalize(raw);
  if (!norm || norm.length > 60) return null;
  let verdict = q.judgment.get(question.id, norm);
  if (!verdict) {
    const v = await judgeAnswer(question.prompt, question.answers.map((a) => a.answer), raw);
    if (!v) return null; // no verdict (error/timeout): don't cache, admin can review
    q.saveJudgment.run(question.id, norm, v.valid ? 1 : 0, v.canonical, v.reason);
    if (!v.valid) return null;
    const sameIdx = v.sameAs ? question.answers.findIndex((a) => a.answer === v.sameAs) : -1;
    if (sameIdx >= 0) addAnswer(question.id, { answer: raw.trim(), aliasOf: sameIdx });
    else addAnswer(question.id, { answer: v.canonical, alias: raw.trim() });
    return parseQuestion(q.question.get(question.id));
  }
  return verdict.valid ? parseQuestion(q.question.get(question.id)) : null;
}

function secondsLeft(play, now = Date.now()) {
  if (!play.shown_at) return config.secondsPerQuestion;
  return config.secondsPerQuestion - (now - play.shown_at) / 1000;
}

/** If the current question's time ran out (e.g. the player closed the tab), record a timeout. */
function expireIfNeeded(play, dive) {
  let current = play;
  while (!current.finished && current.shown_at && secondsLeft(current) < -config.graceSeconds) {
    recordAnswer(current, dive.questions[current.position], null, null);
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

/**
 * Submit an answer. An accepted answer locks in and scores; an answer that isn't
 * accepted lets the player try again until the time runs out. An empty answer is
 * sent by the client when the timer hits zero and locks in a Segfault.
 */
async function submitAnswer(date, playerId, position, raw) {
  const dive = getDive(date);
  if (!dive) return { error: 'No dive is available today.' };
  let play = q.play.get(date, playerId);
  if (!play) return { error: 'Start the dive first.' };
  play = expireIfNeeded(play, dive);
  if (play.finished) return { error: 'You already finished today\'s dive.', finished: true };
  if (play.position !== Number(position) || !play.shown_at) {
    return { error: 'That question is no longer active.', stale: true };
  }
  const receivedAt = Date.now();
  let question = parseQuestion(q.question.get(dive.questions[play.position].id)) || dive.questions[play.position];
  const text = raw == null ? '' : String(raw).trim().slice(0, 100);
  const timedOut = !text || secondsLeft(play, receivedAt) < -config.graceSeconds;

  let result = null;
  if (!timedOut) {
    result = scoreAnswer(question, text);
    if (result.index < 0) {
      const updated = await refereeAnswer(question, text);
      // The play may have moved on while we waited (e.g. a second tab).
      const now = q.playById.get(play.id);
      if (now.position !== play.position || now.finished) return { error: 'That question is no longer active.', stale: true };
      if (updated) {
        question = updated;
        result = scoreAnswer(question, text);
      }
    }
    if (result.index < 0 && question.rule) {
      // A correct number that isn't on the list yet (e.g. a large prime).
      const n = scoring.checkRule(question.rule, text);
      if (n) {
        question = addAnswer(question.id, { answer: n }).question;
        question = parseQuestion(q.question.get(question.id));
        result = scoreAnswer(question, text);
      }
    }
    if (result.index < 0) {
      q.insertMiss.run(play.id, question.id, text, scoring.normalize(text));
      return {
        retry: true,
        typed: text,
        secondsLeft: Math.max(0, secondsLeft(play)),
        message: 'Not an accepted answer. Try again!',
      };
    }
  }

  const locked = recordAnswer(play, question, timedOut ? null : text, timedOut ? null : result);
  const stats = answerStats(question).sort((a, b) => b.share - a.share);
  return {
    timedOut: locked.timedOut,
    finished: locked.finished,
    points: locked.tier.points,
    tier: locked.tier.id,
    matched: locked.index >= 0 ? question.answers[locked.index].answer : null,
    info: locked.index >= 0 ? question.answers[locked.index].info || '' : '',
    sharePct: locked.share == null ? null : Math.round(locked.share * 1000) / 10,
    popular: stats.slice(0, 3).map((x) => x.answer),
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
    practice: isPractice(date),
    score: play.score,
    max: config.diveLength * 100,
    level: scoring.levelFor(play.score).name,
    players: scores.length,
    percentile,
    questions: dive.questions.map((dq, i) => {
      const question = parseQuestion(q.question.get(dq.id)) || dq;
      const row = rows.find((r) => r.position === i);
      const stats = answerStats(question);
      const byShare = [...stats].sort((a, b) => b.share - a.share);
      const rare = byShare.filter((s) => s.tier === 'ologn');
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
        // Every accepted answer with how rare it is, most common first.
        all: byShare.map((s) => ({ answer: s.answer, info: question.answers[s.index].info || '', pct: Math.round(s.share * 10000) / 100, tier: s.tier, mine: !!row && row.answer_index === s.index })),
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

/**
 * Start a random practice dive: 7 random questions, avoiding today's daily dive and
 * the next week's (when the bank is big enough), spread over categories.
 */
/** The topic group of a category (unknown categories go to "other"). */
function groupOf(category) {
  const g = config.topicGroups.find((x) => x.categories.includes(category));
  return g ? g.id : 'other';
}

/** Topic groups with how many questions each has, for the random-dive picker. */
function topics() {
  const counts = {};
  for (const row of q.allQuestions.all()) counts[groupOf(row.category)] = (counts[groupOf(row.category)] || 0) + 1;
  const list = config.topicGroups.map((g) => ({ id: g.id, name: g.name, count: counts[g.id] || 0 }));
  if (counts.other) list.push({ id: 'other', name: 'Other', count: counts.other });
  return { topics: list.filter((t) => t.count > 0) };
}

function newPractice(playerId, groups) {
  const crypto = require('node:crypto');
  const key = `P-${playerId.slice(0, 8)}-${crypto.randomBytes(6).toString('hex')}`;
  const today = todayDate();
  const avoid = new Set();
  getDive(today); // make sure today's dive exists
  for (const row of q.divesBetween.all(today, addDays(today, 7))) for (const id of JSON.parse(row.question_ids)) avoid.add(id);
  const wanted = Array.isArray(groups) && groups.length ? new Set(groups.map(String)) : null;
  const all = q.allQuestions.all().map(parseQuestion).filter((x) => !wanted || wanted.has(groupOf(x.category)));
  if (all.length < config.diveLength) {
    return { error: `Those topics have only ${all.length} questions together. Pick a few more topics.` };
  }
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = crypto.randomInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fresh = shuffle(all.filter((x) => !avoid.has(x.id)));
  const rest = shuffle(all.filter((x) => avoid.has(x.id) && !(JSON.parse(q.dive.get(today)?.question_ids || '[]')).includes(x.id)));
  const picked = [];
  const cats = new Set();
  for (const x of fresh) if (picked.length < config.diveLength && !cats.has(x.category)) { picked.push(x); cats.add(x.category); }
  for (const x of [...fresh, ...rest, ...shuffle(all)]) if (picked.length < config.diveLength && !picked.includes(x)) picked.push(x);
  if (picked.length < config.diveLength) return { error: 'Not enough questions for a practice dive.' };
  const order = { easy: 0, medium: 1, hard: 2 };
  picked.sort((a, b) => (order[a.difficulty] ?? 1) - (order[b.difficulty] ?? 1));
  q.upsertDive.run(key, JSON.stringify(picked.map((x) => x.id)), 2);
  return { dive: key };
}

/** Admin: answers players tried that weren't accepted, minus ones that match by now. */
function unrecognized() {
  const cache = new Map();
  return q.unrecognized.all().filter((row) => {
    if (!cache.has(row.question_id)) cache.set(row.question_id, parseQuestion(q.question.get(row.question_id)));
    const question = cache.get(row.question_id);
    return question && scoring.matchAnswer(row.raw, question.answers, question.prompt) < 0;
  });
}

/** Admin: accept an unrecognized answer, as a new answer or as another name for one. */
function acceptUnrecognized(questionId, norm, { answer, aliasOf }) {
  const out = addAnswer(questionId, { answer, aliasOf });
  q.dismissMisses.run(questionId, norm);
  q.saveJudgment.run(questionId, norm, 1, answer, 'Accepted by admin');
  return { ok: true, index: out.index };
}

const todayDate = (...a) => today(...a);

module.exports = {
  today,
  isPractice,
  practiceOwner,
  newPractice,
  topics,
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
  addAnswer,
  unrecognized,
  acceptUnrecognized,
};
