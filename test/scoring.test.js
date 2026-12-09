'use strict';

const test = require('node:test');
const assert = require('node:assert');
const s = require('../server/scoring');
const seed = require('../data/seed-questions');

test('normalize ignores case, spacing, punctuation and accents', () => {
  assert.equal(s.normalize('  Quick-Sort '), 'quicksort');
  assert.equal(s.normalize('Plankalkül'), 'plankalkul');
  assert.equal(s.normalize('C++'), 'c++');
  assert.equal(s.normalize('F#'), 'f#');
});

const byPrompt = (prompt) => seed.find((x) => x.prompt === prompt);
const answerOf = (prompt, typed) => {
  const question = byPrompt(prompt);
  const i = s.matchAnswer(typed, question.answers, question.prompt);
  return i < 0 ? null : question.answers[i].answer;
};

test('recognises answers the way a person would write them', () => {
  const sort = 'Name a sorting algorithm';
  assert.equal(answerOf(sort, 'stalin sort'), 'Stalin sort');
  assert.equal(answerOf(sort, 'Quick sort algorithm'), 'Quicksort');
  assert.equal(answerOf(sort, 'quick'), 'Quicksort');
  assert.equal(answerOf(sort, 'the merge sort'), 'Merge sort');
  assert.equal(answerOf(sort, 'bubblesort'), 'Bubble sort');
  assert.equal(answerOf(sort, 'quciksort'), 'Quicksort'); // swapped letters
  assert.equal(answerOf(sort, 'heap sort (in place)'), 'Heapsort');
  assert.equal(answerOf(sort, 'TimSort'), 'Timsort');
  assert.equal(answerOf('Name a graph algorithm', "Dijkstra's"), "Dijkstra's algorithm");
  assert.equal(answerOf('Name a graph algorithm', 'dijkstra shortest path'), "Dijkstra's algorithm");
  assert.equal(answerOf('Name a logic gate', 'XOR gate'), 'XOR');
  assert.equal(answerOf('Name a logic gate', 'not'), 'NOT');
  assert.equal(answerOf('Name an x86 instruction mnemonic', 'mov instruction'), 'MOV');
  assert.equal(answerOf('Name an x86-64 register', 'eax'), 'EAX');
  assert.equal(answerOf('Name an x86-64 register', 'stack pointer'), 'RSP');
  assert.equal(answerOf('Name an x86-64 register', 'the rsp register'), 'RSP');
  assert.equal(answerOf('Name a file system', 'ext4 file system'), 'ext4');
  assert.equal(answerOf('Name a component inside a CPU', 'registers'), 'Registers');
  assert.equal(answerOf('Name a component inside a CPU', 'arithmetic logic unit'), 'ALU');
  assert.equal(answerOf('Name a C keyword or standard type', 'volitile'), 'volatile');
  assert.equal(answerOf('Name a C keyword or standard type', 'unsgined'), 'unsigned');
  assert.equal(answerOf('Name a C keyword or standard type', 'uint_64'), 'uint64_t');
  assert.equal(answerOf('Name a C keyword or standard type', 'uint64_t'), 'uint64_t');
  assert.equal(answerOf('Name a C keyword or standard type', 'size_t'), 'size_t');
  assert.equal(answerOf('Name a C++ keyword or standard type', 'std::uint64_t'), 'uint64_t');
  assert.equal(answerOf('Name a prime number', '13'), '13');
  assert.equal(answerOf('Name a mathematical constant', 'π'), 'Pi');
  assert.equal(answerOf('Name a mathematical constant', '√2'), 'Square root of 2');
  assert.equal(answerOf('Name a software design pattern', 'singleton pattern'), 'Singleton');
  assert.equal(answerOf('Name an operating system', 'temple os'), 'TempleOS');
  assert.equal(answerOf('Name a C or POSIX function for working with memory', 'memalign'), 'memalign');
  assert.equal(answerOf('Name a C or POSIX function for working with memory', 'posix_memalign'), 'posix_memalign');
  assert.equal(answerOf('Name an application-layer internet protocol', 'HTTPS'), 'HTTPS');
  assert.equal(answerOf('Name a data structure', 'B-Tree'), 'B-tree');
  assert.equal(answerOf('Name a data structure', 'binary search tree'), 'Binary search tree');
  assert.equal(answerOf('Name a data structure', 'linked lists'), 'Linked list');
  assert.equal(answerOf('Name a pipeline hazard, or a technique to deal with one', 'read after write'), 'RAW');
  assert.equal(answerOf('Name a git subcommand', 'git commit'), 'commit');
  assert.equal(answerOf('Name a git subcommand', 'cherry pick'), 'cherry-pick');
});

test('forgives missing or extra brackets and punctuation', () => {
  assert.equal(answerOf('Name a C++ standard library header', '<vector'), '<vector>');
  assert.equal(answerOf('Name a C++ standard library header', 'vector>'), '<vector>');
  assert.equal(answerOf('Name a function from the C standard library', 'printf('), 'printf');
  assert.equal(answerOf('Name a function from the C standard library', 'malloc();'), 'malloc');
  assert.equal(answerOf('Name an ELF section or segment', 'text'), '.text');
  assert.equal(answerOf('Name an ELF section or segment', '.got.plt'), '.got.plt');
  assert.equal(answerOf('Name a GCC or Clang compiler flag', 'O2'), '-O2');
  assert.equal(answerOf('Name a GCC or Clang compiler flag', '--Wall'), '-Wall');
  assert.equal(answerOf('Name a C++ keyword or standard type', 'static cast'), 'static_cast');
  assert.equal(answerOf('Name a C++ keyword or standard type', 'reinterpret-cast'), 'reinterpret_cast');
  assert.equal(answerOf('Name a CPU microarchitecture (codename)', 'zen2'), 'Zen 2');
});

test('numbers can be typed as expressions', () => {
  assert.equal(s.evalInteger('2^31-1'), 2147483647n);
  assert.equal(s.evalInteger('2**63'), 9223372036854775808n);
  assert.equal(s.evalInteger('1<<20'), 1048576n);
  assert.equal(s.evalInteger('10^9+7'), 1000000007n);
  assert.equal(s.evalInteger('1e9+7'), 1000000007n);
  assert.equal(s.evalInteger('(2^61)-1'), 2305843009213693951n);
  assert.equal(s.evalInteger('2^3^2'), 512n);
  assert.equal(s.evalInteger('7/2'), null);
  assert.equal(s.evalInteger('2^99999'), null);
  assert.equal(s.evalInteger('rm -rf'), null);
  assert.equal(answerOf('Name a prime number', '2^31-1'), '2147483647');
  assert.equal(answerOf('Name a power of two', '2^63'), '9223372036854775808');
  assert.equal(answerOf('Name a power of two', '2^10'), '1024');
  assert.equal(answerOf('Name a well-known TCP or UDP port number', '2^16-1'), null);
  assert.equal(s.checkRule('prime', '2^61-1'), '2305843009213693951');
  assert.equal(s.checkRule('power-of-two', '1<<40'), '1099511627776');
});

test('stays strict where one character changes the meaning', () => {
  assert.equal(answerOf('Name an x86 instruction mnemonic', 'jle'), 'JLE');
  assert.equal(answerOf('Name an x86 instruction mnemonic', 'jl'), 'JL');
  assert.equal(answerOf('Name an x86-64 register', 'r16'), null);
  assert.equal(answerOf('Name a well-known TCP or UDP port number', '81'), null);
  assert.equal(answerOf('Name a C++ standard library header', '#include <vector>'), '<vector>');
  assert.equal(answerOf('Name a C++ standard library header', 'vector'), '<vector>');
  assert.equal(answerOf('Name a function from the C standard library', 'printf()'), 'printf');
  assert.equal(answerOf('Name a function from the C standard library', 'sprintf'), 'sprintf');
  assert.equal(answerOf('Name a logic gate', 'xand'), null);
});

test('rejects lists of several answers and nonsense', () => {
  const sort = 'Name a sorting algorithm';
  assert.equal(answerOf(sort, 'bubble sort merge sort'), null);
  assert.equal(answerOf(sort, 'bubble or quick'), null);
  assert.equal(answerOf(sort, 'asdfgh'), null);
  assert.equal(answerOf(sort, 'sort'), null);
  assert.equal(answerOf('Name a logic gate', 'and or'), null);
  assert.equal(answerOf(sort, ''), null);
});

test('rank-based tiers: at least 10 per tier from 51 answers', () => {
  for (const m of [50, 60, 99, 200, 400]) {
    const t = s.rankTiers(m);
    assert.equal(t.length, m);
    for (const id of ['onfact', 'o2n', 'on2', 'onlogn', 'ologn']) {
      assert.ok(t.filter((x) => x === id).length >= 10, `${id} has 10+ of ${m}`);
    }
    assert.ok(!t.includes('o1'), 'O(1) is never assigned by rank');
    assert.equal(t[0], 'onfact');
    assert.equal(t[m - 1], 'ologn');
  }
  assert.deepEqual(s.rankTiers(5), ['onfact', 'o2n', 'on2', 'onlogn', 'ologn']);
});

test('real answers gradually outweigh the priors', () => {
  // A rare answer per the priors stays rare with no players...
  assert.ok(s.shareOf(1, 1000, 0, 0) < 0.005);
  // ...but becomes common if half of 10,000 real players say it.
  assert.ok(s.shareOf(1, 1000, 5000, 10000) > 0.3);
});

test('levels cover the score range', () => {
  assert.equal(s.levelFor(0).name, 'Hello World');
  assert.equal(s.levelFor(700).name, 'Turing Laureate');
});

test('sample questions: every answer and alias is recognised as itself', () => {
  assert.ok(seed.length >= 40, 'enough sample questions');
  for (const question of seed) {
    assert.ok(question.answers.length >= 51, `"${question.prompt}" has ${question.answers.length} answers, needs 51+`);
    assert.equal(question.answers.filter((a) => a.pinned).length, 1, `"${question.prompt}" has exactly one pinned O(1) answer`);
  }
  for (const question of seed) {
    const names = new Set();
    question.answers.forEach((a, i) => {
      assert.ok(!names.has(a.answer.toLowerCase()), `duplicate "${a.answer}" in "${question.prompt}"`);
      names.add(a.answer.toLowerCase());
      for (const text of [a.answer, ...a.aliases]) {
        const got = s.matchAnswer(text, question.answers, question.prompt);
        assert.equal(got, i, `"${text}" in "${question.prompt}" matched ${got >= 0 ? question.answers[got].answer : 'nothing'}`);
      }
    });
  }
});

test('questions are validated and cleaned', () => {
  const { sanitizeQuestion } = require('../server/questions');
  const parsed = JSON.parse('[{"prompt":"Name a Unix signal","category":"Systems","difficulty":"weird","answers":[{"answer":"SIGKILL","weight":50},{"answer":"SIGTERM","aliases":["TERM"],"weight":40},{"answer":"sigkill"},{"answer":"SIGHUP","weight":900}]}]');
  const q = sanitizeQuestion(parsed[0]);
  assert.equal(q.difficulty, 'medium');
  assert.equal(q.answers.length, 3); // duplicate SIGKILL dropped
  assert.equal(q.answers[2].weight, 100); // clamped
  assert.throws(() => sanitizeQuestion({ prompt: 'x', answers: [{ answer: 'a' }] }));
});

test('approved community answers land in the chosen tier', () => {
  const { applyCommunity } = require('../data/community');
  const { rankTiers } = require('../server/scoring');
  const fresh = () => JSON.parse(JSON.stringify(require('../data/seed-questions').find((x) => x.prompt === 'Name an operating system')));
  const tierOf = (question, name) => {
    const ranked = question.answers.filter((a) => !a.pinned).sort((a, b) => b.weight - a.weight);
    if (question.answers.find((a) => a.answer === name).pinned) return 'o1';
    return rankTiers(ranked.length)[ranked.findIndex((a) => a.answer === name)];
  };
  for (const tier of ['ologn', 'onlogn', 'on2', 'o2n', 'onfact']) {
    const question = fresh();
    applyCommunity([question], [{ prompt: question.prompt, answer: 'Zz Test', tier }]);
    assert.equal(tierOf(question, 'Zz Test'), tier);
  }
  const question = fresh();
  const old = question.answers.find((a) => a.pinned).answer;
  applyCommunity([question], [{ prompt: question.prompt, answer: 'Zz Test', tier: 'o1', info: 'x' }]);
  assert.equal(question.answers.filter((a) => a.pinned).length, 1);
  assert.equal(tierOf(question, 'Zz Test'), 'o1');
  assert.equal(tierOf(question, old), 'ologn');
});
