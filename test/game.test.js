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

test('a player can play the whole daily dive once', async () => {
  const call = client();
  const today = await call('GET', '/api/today');
  assert.equal(today.body.started, false);

  let score = 0;
  for (let i = 0; i < 7; i++) {
    const next = await call('POST', '/api/play/next');
    assert.equal(next.body.position, i);
    assert.ok(next.body.prompt.startsWith('Name'));
    const ans = await call('POST', '/api/play/answer', { position: i, answer: i === 0 ? 'not a real answer zzz' : 'x' });
    assert.equal(ans.status, 200);
    score = ans.body.score;
  }
  const done = await call('POST', '/api/play/next');
  assert.equal(done.body.finished, true);

  const res = await call('GET', '/api/play/results');
  assert.equal(res.body.questions.length, 7);
  assert.equal(res.body.score, score);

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
  const rare = game.scoreAnswer(sorting, 'spaghetti sort');
  assert.ok(common.tier.points < rare.tier.points);
  assert.equal(rare.tier.name, 'O(1)');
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

test('admin can accept an unrecognized answer and players get the points', async () => {
  const admin = client();
  await admin('POST', '/api/admin/login', { password: 'secret' });
  const { body } = await admin('GET', '/api/admin/unrecognized');
  const item = body.items.find((x) => x.norm === 'notarealanswerzzz');
  assert.ok(item, 'the invalid answer from the first test is listed');
  const res = await admin('POST', '/api/admin/unrecognized/accept', { questionId: item.question_id, norm: item.norm, answer: 'Not a real answer' });
  assert.equal(res.body.updated, 1);
});
