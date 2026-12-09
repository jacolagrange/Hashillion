'use strict';

const test = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Use a throwaway database for this test run.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hashillion-'));
process.env.DB_PATH = path.join(dir, 'test.db');

const app = require('../server/index');

let server;
let base;
test.before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

function client() {
  let cookie = '';
  return async (method, url, body) => {
    const res = await fetch(base + url, {
      method,
      headers: { 'content-type': 'application/json', cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.getSetCookie();
    if (set.length) {
      const jar = Object.fromEntries(cookie.split('; ').filter(Boolean).map((c) => c.split('=')));
      for (const c of set) {
        const [kv] = c.split(';');
        const [k, v] = kv.split('=');
        jar[k] = v;
      }
      cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
    }
    return { status: res.status, body: await res.json() };
  };
}

test('a wrong answer can be retried, a right one locks in, time-out is a Segfault', async () => {
  const call = client();
  const today = await call('GET', '/api/today');
  assert.equal(today.body.started, false);
  const seed = require('../data/seed-questions');

  let score = 0;
  for (let i = 0; i < 7; i++) {
    const next = await call('POST', '/api/play/next');
    assert.equal(next.body.position, i);
    if (i === 0) {
      // Wrong answer: not locked in, same question stays active.
      const wrong = await call('POST', '/api/play/answer', { position: 0, answer: 'not a real answer zzz' });
      assert.equal(wrong.body.retry, true);
      const again = await call('POST', '/api/play/next');
      assert.equal(again.body.position, 0);
    }
    if (i === 1) {
      // Timer ran out: the client sends an empty answer.
      const out = await call('POST', '/api/play/answer', { position: 1, answer: '' });
      assert.equal(out.body.tier, 'invalid');
      assert.equal(out.body.timedOut, true);
      continue;
    }
    const question = seed.find((x) => x.prompt === next.body.prompt);
    const ans = await call('POST', '/api/play/answer', { position: i, answer: question.answers[0].answer });
    assert.equal(ans.status, 200);
    assert.ok(ans.body.points > 0, `${question.answers[0].answer} scores`);
    score = ans.body.score;
  }
  const done = await call('POST', '/api/play/next');
  assert.equal(done.body.finished, true);

  const res = await call('GET', '/api/play/results');
  assert.equal(res.body.questions.length, 7);
  assert.equal(res.body.score, score);
  assert.equal(res.body.questions[1].tier, 'invalid');
  assert.ok(res.body.questions[0].all.length > 10, 'results list every accepted answer');

  const again = await call('POST', '/api/play/answer', { position: 0, answer: 'again' });
  assert.equal(again.status, 400);
});

test('rarity: a common answer scores less than a rare one', async () => {
  const { q, parseQuestion } = require('../server/db');
  const byPrompt = (p) => parseQuestion(q.question.get(q.questionByPrompt.get(p).id));
  const sorting = byPrompt('Name a sorting algorithm');
  assert.ok(sorting);

  const game = require('../server/game');
  const common = game.scoreAnswer(sorting, 'bubble sort');
  const rare = game.scoreAnswer(sorting, 'stalin sort');
  assert.equal(common.tier.name, 'O(n!)');
  assert.equal(rare.tier.name, 'O(1)');
  assert.ok(common.tier.points < rare.tier.points);

  // Exactly one O(1) per question, 10+ in every other tier.
  const stats = game.answerStats(sorting);
  const by = (id) => stats.filter((x) => x.tier === id).length;
  assert.equal(by('o1'), 1);
  for (const id of ['ologn', 'onlogn', 'on2', 'o2n', 'onfact']) assert.ok(by(id) >= 10, `${id}: ${by(id)}`);

  const os = byPrompt('Name an operating system');
  assert.equal(game.scoreAnswer(os, 'TempleOS').tier.name, 'O(1)');
  assert.equal(game.scoreAnswer(os, 'Windows').tier.name, 'O(n!)');
});

test('random practice dives: unlimited, separate from the daily stats', async () => {
  const call = client();
  const seed = require('../data/seed-questions');
  const game = require('../server/game');
  const { q, parseQuestion } = require('../server/db');
  for (let round = 0; round < 2; round++) {
    const { body } = await call('POST', '/api/practice/new');
    assert.match(body.dive, /^P-/);
    let prompt = null;
    for (let i = 0; i < 7; i++) {
      const next = await call('POST', '/api/play/next', { dive: body.dive });
      assert.equal(next.body.position, i);
      prompt = next.body.prompt;
      const question = seed.find((x) => x.prompt === prompt);
      const before = game.answerStats(parseQuestion(q.allQuestions.all().find((x) => x.prompt === prompt)));
      const ans = await call('POST', '/api/play/answer', { dive: body.dive, position: i, answer: question.answers[0].answer });
      assert.ok(ans.body.points > 0);
      const after = game.answerStats(parseQuestion(q.allQuestions.all().find((x) => x.prompt === prompt)));
      assert.equal(after[0].count, before[0].count, 'practice answers do not count');
    }
    const res = await call('GET', `/api/play/results?dive=${body.dive}`);
    assert.equal(res.body.practice, true);
    assert.equal(res.body.questions.length, 7);
  }
  // Someone else's practice key falls back to the daily dive.
  const other = client();
  const theirs = await other('POST', '/api/play/next', { dive: 'P-00000000-000000000000' });
  assert.equal(theirs.body.position, 0);
});

test('random dives can be limited to chosen topics', async () => {
  const call = client();
  const { body } = await call('GET', '/api/topics');
  const math = body.topics.find((t) => t.id === 'math');
  assert.ok(math && math.count >= 7);
  const config = require('../server/config');
  const cats = config.topicGroups.find((g) => g.id === 'math').categories;
  const r = await call('POST', '/api/practice/new', { topics: ['math'] });
  for (let i = 0; i < 7; i++) {
    const next = await call('POST', '/api/play/next', { dive: r.body.dive });
    assert.ok(cats.includes(next.body.category), `${next.body.category} is a maths category`);
    await call('POST', '/api/play/answer', { dive: r.body.dive, position: i, answer: '' });
  }
  const tiny = await call('POST', '/api/practice/new', { topics: ['nope'] });
  assert.equal(tiny.status, 400);
});

test('daily dives: same for everyone, no repeats until every question was used', () => {
  const game = require('../server/game');
  const { q } = require('../server/db');
  const total = q.allQuestions.all().length;
  const days = Math.floor(total / 7);
  const seen = new Set();
  for (let d = 0; d < days; d++) {
    const ids = game.suggestDive(game.addDays('2026-12-09', d));
    assert.equal(new Set(ids).size, 7);
    for (const id of ids) {
      assert.ok(!seen.has(id), 'a question repeated within one cycle');
      seen.add(id);
    }
  }
  assert.deepEqual(game.suggestDive('2027-01-01'), game.suggestDive('2027-01-01'));
  assert.equal(game.diveNumber('2026-12-09'), 1);
});
