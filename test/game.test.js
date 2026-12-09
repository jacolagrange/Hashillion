'use strict';

const test = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Use a throwaway database and admin password for this test run.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hashillion-'));
process.env.DB_PATH = path.join(dir, 'test.db');
process.env.ADMIN_PASSWORD = 'secret';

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
  const admin = client();
  assert.equal((await admin('POST', '/api/admin/login', { password: 'wrong' })).status, 401);
  assert.equal((await admin('POST', '/api/admin/login', { password: 'secret' })).status, 200);
  const { body } = await admin('GET', '/api/admin/questions');
  const sorting = body.questions.find((x) => x.prompt === 'Name a sorting algorithm');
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

  const os = body.questions.find((x) => x.prompt === 'Name an operating system');
  assert.equal(game.scoreAnswer(os, 'TempleOS').tier.name, 'O(1)');
  assert.equal(game.scoreAnswer(os, 'Windows').tier.name, 'O(n!)');
});

test('admin can schedule a dive, and guests cannot', async () => {
  const guest = client();
  assert.equal((await guest('GET', '/api/admin/questions')).status, 401);

  const admin = client();
  await admin('POST', '/api/admin/login', { password: 'secret' });
  const date = '2030-01-01';
  const { body: suggestion } = await admin('GET', `/api/admin/dives/${date}/suggest`);
  assert.equal(suggestion.questionIds.length, 7);
  const ids = [...suggestion.questionIds].reverse();
  assert.equal((await admin('PUT', `/api/admin/dives/${date}`, { questionIds: ids })).status, 200);
  const { body: list } = await admin('GET', '/api/admin/dives?from=2030-01-01&to=2030-01-02');
  assert.deepEqual(list.dives[0].questionIds, ids);
  assert.equal((await admin('PUT', `/api/admin/dives/${date}`, { questionIds: ids.slice(1) })).status, 400);
});

test('admin can accept an unrecognized answer, after which it counts', async () => {
  const admin = client();
  await admin('POST', '/api/admin/login', { password: 'secret' });
  const { body } = await admin('GET', '/api/admin/unrecognized');
  const item = body.items.find((x) => x.norm === 'notarealanswerzzz');
  assert.ok(item, 'the wrong answer from the first test is listed');
  const res = await admin('POST', '/api/admin/unrecognized/accept', { questionId: item.question_id, norm: item.norm, answer: 'Not a real answer' });
  assert.equal(res.status, 200);
  const after = await admin('GET', '/api/admin/unrecognized');
  assert.ok(!after.body.items.some((x) => x.norm === 'notarealanswerzzz'));
  const game = require('../server/game');
  const { q, parseQuestion } = require('../server/db');
  const question = parseQuestion(q.question.get(item.question_id));
  assert.ok(game.scoreAnswer(question, 'not a real answer').index >= 0);
});

test('importing questions pasted from a Claude chat', async () => {
  const admin = client();
  await admin('POST', '/api/admin/login', { password: 'secret' });
  const prompt = await admin('POST', '/api/admin/chat-prompt', { topic: 'Unix signals', count: 2 });
  assert.match(prompt.body.text, /Unix signals/);
  const pasted = 'Sure! Here they are:\n```json\n[{"prompt":"Name a Unix signal","category":"Systems","difficulty":"medium","answers":[{"answer":"SIGKILL","weight":40},{"answer":"SIGTERM","weight":30},{"answer":"SIGSEGV","aliases":["segv"],"weight":10}]}]\n```';
  const imp = await admin('POST', '/api/admin/import', { text: pasted });
  assert.equal(imp.body.questions.length, 1);
  assert.equal(imp.body.questions[0].answers.length, 3);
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
