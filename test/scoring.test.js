'use strict';

const test = require('node:test');
const assert = require('node:assert');
const s = require('../server/scoring');
const seed = require('../data/seed-questions');

test('normalize ignores case, spacing, punctuation and accents', () => {
  assert.equal(s.normalize('  Quick-Sort '), 'quicksort');
  assert.equal(s.normalize('The Linked List'), 'linkedlist');
  assert.equal(s.normalize('Plankalkül'), 'plankalkul');
  assert.equal(s.normalize('C++'), 'c++');
  assert.equal(s.normalize('F#'), 'f#');
});

test('matchAnswer finds answers, aliases and small typos', () => {
  const answers = [
    { answer: 'Quicksort', aliases: ['quick sort'] },
    { answer: 'Merge sort', aliases: [] },
    { answer: 'C', aliases: [] },
    { answer: 'C++', aliases: [] },
    { answer: '404', aliases: [] },
  ];
  assert.equal(s.matchAnswer('quick sort', answers), 0);
  assert.equal(s.matchAnswer('QUICKSORT', answers), 0);
  assert.equal(s.matchAnswer('quciksort', answers), 0); // typo
  assert.equal(s.matchAnswer('mergesort', answers), 1);
  assert.equal(s.matchAnswer('c', answers), 2);
  assert.equal(s.matchAnswer('c++', answers), 3);
  assert.equal(s.matchAnswer('405', answers), -1); // numbers must be exact
  assert.equal(s.matchAnswer('', answers), -1);
  assert.equal(s.matchAnswer('bogosort', answers), -1);
});

test('rarer answers land in better complexity tiers', () => {
  assert.equal(s.tierFor(0.5).name, 'O(n!)');
  assert.equal(s.tierFor(0.15).name, 'O(2ⁿ)');
  assert.equal(s.tierFor(0.07).name, 'O(n²)');
  assert.equal(s.tierFor(0.03).name, 'O(n log n)');
  assert.equal(s.tierFor(0.01).name, 'O(log n)');
  assert.equal(s.tierFor(0.001).name, 'O(1)');
});

test('real answers gradually outweigh the priors', () => {
  // A rare answer per the priors stays rare with no players...
  assert.ok(s.shareOf(1, 1000, 0, 0) < 0.005);
  // ...but becomes common if half of 1000 real players say it.
  assert.ok(s.shareOf(1, 1000, 500, 1000) > 0.3);
});

test('levels cover the score range', () => {
  assert.equal(s.levelFor(0).name, 'Hello World');
  assert.equal(s.levelFor(700).name, 'Turing Laureate');
});

test('sample questions: every answer matches itself and nothing collides', () => {
  assert.ok(seed.length >= 21, 'enough sample questions for three dives');
  for (const question of seed) {
    const owner = new Map();
    question.answers.forEach((a, i) => {
      for (const key of [a.answer, ...a.aliases].map(s.normalize)) {
        assert.ok(key, `empty key in "${question.prompt}"`);
        assert.ok(
          !owner.has(key) || owner.get(key) === i,
          `"${key}" is used by two answers in "${question.prompt}"`
        );
        owner.set(key, i);
      }
    });
    question.answers.forEach((a, i) => {
      assert.equal(s.matchAnswer(a.answer, question.answers), i, `${a.answer} in "${question.prompt}"`);
    });
  }
});

test('generated questions are parsed and cleaned', () => {
  const { extractJson, sanitizeQuestion } = require('../server/generate');
  const parsed = extractJson('Here you go:\n[{"prompt":"Name a Unix signal","category":"Systems","difficulty":"weird","answers":[{"answer":"SIGKILL","weight":50},{"answer":"SIGTERM","aliases":["TERM"],"weight":40},{"answer":"sigkill"},{"answer":"SIGHUP","weight":900}]}]');
  const q = sanitizeQuestion(parsed[0]);
  assert.equal(q.difficulty, 'medium');
  assert.equal(q.answers.length, 3); // duplicate SIGKILL dropped
  assert.equal(q.answers[2].weight, 100); // clamped
  assert.throws(() => sanitizeQuestion({ prompt: 'x', answers: [{ answer: 'a' }] }));
});
