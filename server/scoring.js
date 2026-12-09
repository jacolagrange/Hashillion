'use strict';

/**
 * Rarity tiers, named after time complexities, rarest first.
 * Tiers are assigned by RANK, not by a fixed percentage: all accepted answers of
 * a question are sorted from most to least common and split into groups.
 *  - O(1): exactly one answer, the question's pinned answer (or else the rarest)
 *  - the rest is split from common to rare; every group has at least 10 answers
 *    when the question has 51 or more (see rankTiers).
 */
const TIERS = [
  { id: 'o1', name: 'O(1)', label: 'Constant time: the one answer almost nobody finds', points: 100 },
  { id: 'ologn', name: 'O(log n)', label: 'Logarithmic: a rare find', points: 80 },
  { id: 'onlogn', name: 'O(n log n)', label: 'Linearithmic: nicely uncommon', points: 60 },
  { id: 'on2', name: 'O(n²)', label: 'Quadratic: a fair few say it', points: 40 },
  { id: 'o2n', name: 'O(2ⁿ)', label: 'Exponential: a popular pick', points: 25 },
  { id: 'onfact', name: 'O(n!)', label: 'Factorial: among the most common answers', points: 10 },
];

/** Share of the ranked answers (from the most common end) in each tier, and the minimum size. */
const TIER_SHARES = [['onfact', 0.10], ['o2n', 0.12], ['on2', 0.15], ['onlogn', 0.20]];
const MIN_PER_TIER = 10;

/**
 * Tier for every rank position, most common first, for `m` answers (O(1) excluded).
 * With m >= 50 each tier gets at least 10 answers; smaller questions are split evenly.
 */
function rankTiers(m) {
  const out = [];
  if (m >= MIN_PER_TIER * 5) {
    for (const [id, share] of TIER_SHARES) {
      const size = Math.max(MIN_PER_TIER, Math.round(m * share));
      for (let i = 0; i < size; i++) out.push(id);
    }
    while (out.length < m) out.push('ologn');
    return out.slice(0, m);
  }
  const ids = ['onfact', 'o2n', 'on2', 'onlogn', 'ologn'];
  const base = Math.floor(m / 5);
  let extra = m - base * 5;
  for (let g = 0; g < 5; g++) {
    // Remainders go to the rarer groups.
    const size = base + (g >= 5 - extra ? 1 : 0);
    for (let i = 0; i < size; i++) out.push(ids[g]);
  }
  return out;
}

const INVALID = { id: 'invalid', name: 'Segfault', label: 'Time ran out without an accepted answer', points: 0 };

/**
 * Number of imaginary players whose answers come from the popularity priors.
 * High enough that a handful of early players can't reshuffle the tiers; after
 * about a thousand real answers to a prompt, real data dominates.
 */
const PRIOR_PLAYERS = 1000;

/** Rank titles for a total score (max 700). */
const LEVELS = [
  { min: 0, name: 'Hello World' },
  { min: 150, name: 'Junior Dev' },
  { min: 300, name: 'Senior Dev' },
  { min: 450, name: 'Staff Engineer' },
  { min: 580, name: 'Distinguished Engineer' },
  { min: 660, name: 'Turing Laureate' },
];

// ---------------------------------------------------------------------------
// Answer matching
//
// A typed answer is turned into a few "keys", and so is every accepted answer
// and alias. Two keys match when they are equal, or close enough to count as
// a typo. The steps, applied the same way to both sides:
//   1. lowercase, strip accents, drop possessive 's, split into words
//   2. drop filler words: generic ones ("algorithm", "method") and words from
//      the prompt itself ("Name a logic gate" -> "XOR gate" means "XOR")
//   3. join the remaining words without spaces ("quick sort" == "quicksort")
//   4. also try the singular form of the last word ("registers" == "register")
// ---------------------------------------------------------------------------

/** Words that never carry meaning in an answer. */
const FILLER = new Set([
  'algorithm', 'algorithms', 'algo', 'method', 'technique', 'approach', 'scheme', 'strategy',
  'the', 'a', 'an', 'my', 'answer', 'is', 'its', 'called', 'named', 'using', 'std',
]);
/**
 * Prompt words that are also real answers, so they are never treated as filler
 * ("Name a logic gate" must not strip "and", "or", "not").
 */
const PROTECTED = new Set([
  'and', 'or', 'not', 'xor', 'nor', 'nand', 'xnor', 'c', 'b', 'd', 'r', 's', 't', 'x', 'k',
  'in', 'out', 'if', 'do', 'for', 'int', 'char', 'long', 'short', 'set', 'map', 'list', 'array', 'stack', 'queue',
  'heap', 'tree', 'graph', 'cache', 'register', 'registers', 'string', 'time', 'file', 'free', 'read', 'write', 'open',
  'close', 'kill', 'exit', 'wait', 'link', 'flush', 'lock', 'test', 'call', 'ret', 'jmp', 'data', 'control', 'memory',
  'binary', 'unsigned', 'signed', 'float', 'double', 'single', 'linear', 'one', 'two', 'half', 'full',
]);

const LEADING = new Set(['the', 'a', 'an']);

const SYMBOLS = { 'π': ' pi ', 'φ': ' phi ', 'ϕ': ' phi ', 'τ': ' tau ', 'γ': ' gamma ', '∞': ' infinity ', '√': ' sqrt ', 'λ': ' lambda ', 'Ω': ' omega ', 'Θ': ' theta ', 'ε': ' epsilon ' };

function words(input) {
  return String(input || '')
    .replace(/[πφϕτγ∞√λΩΘε]/g, (c) => SYMBOLS[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[’'`]s\b/g, '') // Dijkstra's -> Dijkstra
    .replace(/[’'`]/g, '')
    .split(/[^a-z0-9+#*]+/)
    .filter(Boolean);
}

/** Filler words for one prompt: generic filler plus the prompt's own words. */
function fillerFor(prompt) {
  const set = new Set(FILLER);
  for (const w of words(prompt)) {
    if (w.length > 1 && !PROTECTED.has(w)) set.add(w);
    // Singular and plural of prompt words ("registers" in "Name an x86-64 register").
    if (w.length > 3 && !PROTECTED.has(w)) set.add(`${w}s`);
    // "sorting" in the prompt means "sort" is filler too.
    if (w.length > 5 && w.endsWith('ing')) set.add(w.slice(0, -3));
  }
  return set;
}

function singular(w) {
  if (w.length <= 3 || /(ss|us|is|os|as)$/.test(w)) return w;
  if (/ies$/.test(w)) return `${w.slice(0, -3)}y`;
  if (/(ches|shes|xes|ses)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s')) return w.slice(0, -1);
  return w;
}

/** Plain key: everything kept, only spacing and punctuation removed. */
function normalize(input) {
  return words(input).join('');
}

/**
 * Keys an answer can be recognised by, most specific first:
 * the full form, then (with `filler`) the form without filler words,
 * then (with `plural`) the singular of the last word. Accepted answers are
 * indexed without the plural step, so "HTTPS" never turns into "HTTP";
 * only typed answers try it, after everything else.
 */
function keysOf(text, filler, { plural = false } = {}) {
  let ws = words(text);
  while (ws.length > 1 && LEADING.has(ws[0])) ws = ws.slice(1);
  const out = [];
  const push = (k) => { if (k && !out.includes(k)) out.push(k); };
  const forms = [ws];
  if (filler) {
    const kept = ws.filter((w) => !filler.has(w));
    if (kept.length) forms.push(kept);
  }
  for (const f of forms) push(f.join(''));
  if (plural) {
    for (const f of forms.filter((x) => x.length)) {
      const last = f[f.length - 1];
      const sing = singular(last);
      if (sing !== last) push([...f.slice(0, -1), sing].join(''));
    }
  }
  return out;
}

/**
 * Damerau-Levenshtein distance (optimal string alignment): a swap of two
 * neighbouring letters counts as one typo. Exits early above `limit`.
 */
function distance(a, b, limit = 3) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const rows = [];
  for (let i = 0; i <= a.length; i++) {
    rows.push(new Array(b.length + 1).fill(0));
    rows[i][0] = i;
  }
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, rows[i - 2][j - 2] + 1);
      rows[i][j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > limit) return limit + 1;
  }
  return rows[a.length][b.length];
}

/**
 * How many typos a key of this length may contain.
 * "Strict" questions have short, exact answers (registers, mnemonics, port numbers),
 * where one letter changes the meaning, so they forgive less.
 */
function typoAllowance(key, strict) {
  if (/^[0-9]+$/.test(key) || /[0-9]/.test(key) && key.length <= 6) return 0;
  if (strict) return key.length >= 6 ? 1 : 0;
  if (key.length >= 14) return 3;
  if (key.length >= 9) return 2;
  if (key.length >= 5) return 1;
  return 0;
}

/** Precompute keys for a question's answers. Cached per answers array. */
const indexCache = new WeakMap();
function buildIndex(answers, prompt) {
  const cached = indexCache.get(answers);
  if (cached && cached.prompt === prompt) return cached;
  const filler = fillerFor(prompt || '');
  const entries = []; // { key, index }
  const exact = new Map();
  // Full forms first, so they always win over forms with filler words removed
  // ("posix_memalign" must stay distinct from "memalign").
  answers.forEach((a, index) => {
    for (const text of [a.answer, ...(a.aliases || [])]) {
      const full = keysOf(text, null)[0];
      if (full && !exact.has(full)) exact.set(full, index);
      if (full) entries.push({ key: full, index });
    }
  });
  answers.forEach((a, index) => {
    for (const text of [a.answer, ...(a.aliases || [])]) {
      for (const key of keysOf(text, filler).slice(1)) {
        if (!exact.has(key)) {
          exact.set(key, index);
          entries.push({ key, index });
        }
      }
    }
  });
  const lengths = answers.map((a) => normalize(a.answer).length).sort((x, y) => x - y);
  const median = lengths.length ? lengths[Math.floor(lengths.length / 2)] : 0;
  const promptWords = new Set(words(prompt || ''));
  const index = { prompt, filler, promptWords, entries, exact, strict: median <= 5 };
  indexCache.set(answers, index);
  return index;
}

/**
 * Find which accepted answer (if any) a typed answer refers to.
 * @param {string} input typed answer
 * @param {{answer:string, aliases?:string[]}[]} answers accepted answers
 * @param {string} [prompt] the question's prompt, used to ignore filler words
 * @returns {number} index into answers, or -1
 */
function matchAnswer(input, answers, prompt = '') {
  if (!String(input || '').trim()) return -1;
  // "2^31-1" means 2147483647: match the value of a typed arithmetic expression.
  const value = expressionValue(input);
  if (value !== null) {
    const idx0 = buildIndex(answers, prompt);
    if (idx0.exact.has(value)) return idx0.exact.get(value);
    return -1; // an expression is a number, never a word answer
  }
  const idx = buildIndex(answers, prompt);
  const typedKeys = keysOf(input, idx.filler, { plural: true });
  if (!typedKeys.length) return -1;

  // 1. Exact match on any key.
  for (const k of typedKeys) if (idx.exact.has(k)) return idx.exact.get(k);

  // 2. The answer appears inside a longer phrase ("dijkstra shortest path").
  //    Only if exactly one accepted answer appears, so typing a list doesn't work.
  const ws = words(input).filter((w) => !idx.filler.has(w));
  if (ws.length > 1 && ws.length <= 8) {
    const found = new Map(); // answer index -> longest matched length
    for (let i = 0; i < ws.length; i++) {
      for (let j = i + 1; j <= ws.length; j++) {
        const part = ws.slice(i, j);
        for (const k of keysOf(part.join(' '), null, { plural: true })) {
          if (idx.exact.has(k) && k.length >= 2) {
            const a = idx.exact.get(k);
            found.set(a, Math.max(found.get(a) || 0, k.length));
          }
        }
      }
    }
    // Typing several different answers at once is rejected.
    let winner = -1;
    if (found.size === 1) {
      winner = [...found.keys()][0];
    } else if (found.size > 1) {
      // Allowed only if the others are pieces of the longest match
      // (e.g. "binary search tree" also contains "tree").
      const [best, second] = [...found.entries()].sort((x, y) => y[1] - x[1]);
      const bestKeys = idx.entries.filter((e) => e.index === best[0]).map((e) => e.key);
      const covered = [...found.keys()].filter((a) => a !== best[0]).every((a) => idx.entries
        .filter((e) => e.index === a).some((e) => bestKeys.some((bk) => bk.includes(e.key))));
      if (best[1] > second[1] && covered) winner = best[0];
      else return -1;
    }
    if (winner >= 0) {
      // The answer must be a real part of what was typed, not one short word in a
      // sentence of nonsense ("not a real answer" is not the logic gate NOT).
      const typedLen = ws.filter((w) => !idx.promptWords.has(w)).join('').length || 1;
      const len = found.get(winner);
      const enough = len >= 4 ? len / typedLen >= 1 / 3 : len / typedLen >= 0.6;
      return enough ? winner : -1;
    }
  }

  // 3. Typos: closest key within the allowance. A tie between two different
  //    answers is ambiguous, so it is rejected.
  let best = -1;
  let bestDist = Infinity;
  let tie = false;
  for (const tk of typedKeys) {
    for (const e of idx.entries) {
      const allowed = Math.min(typoAllowance(e.key, idx.strict), typoAllowance(tk, idx.strict));
      if (!allowed) continue;
      const d = distance(tk, e.key, allowed);
      if (d > allowed) continue;
      if (d < bestDist) {
        best = e.index;
        bestDist = d;
        tie = false;
      } else if (d === bestDist && e.index !== best) {
        tie = true;
      }
    }
  }
  return tie ? -1 : best;
}

/**
 * Share of players that gave this answer, blending popularity priors with real answers.
 * With few real players the priors decide; as more people play, real data takes over.
 */
function shareOf(weight, totalWeight, count, total) {
  const prior = totalWeight > 0 ? (weight / totalWeight) * PRIOR_PLAYERS : 0;
  return (prior + count) / (PRIOR_PLAYERS + total);
}

function levelFor(score) {
  let level = LEVELS[0];
  for (const l of LEVELS) if (score >= l.min) level = l;
  return level;
}

/**
 * Evaluate a typed integer expression exactly, e.g. "2^31-1", "2**63", "1<<20",
 * "10^9+7", "1e9+7", "(2^61)-1". Returns a BigInt, or null if it isn't one.
 * Supports + - * / % ^ ** << >> and parentheses; division must be exact.
 */
function evalInteger(input) {
  const src = String(input || '').trim().replace(/[\s,_']/g, '').replace(/\*\*/g, '^').replace(/×/g, '*').replace(/−/g, '-');
  if (!src || src.length > 60 || !/^[0-9e+\-*/%^()<>]+$/i.test(src) || !/[0-9]/.test(src)) return null;
  const tokens = src.match(/\d+e\d+|\d+|<<|>>|[+\-*/%^()]/gi);
  if (!tokens || tokens.join('') !== src) return null;
  let i = 0;
  const peek = () => tokens[i];
  const take = () => tokens[i++];
  const num = (t) => {
    const m = /^(\d+)e(\d+)$/i.exec(t);
    if (m) return BigInt(m[1]) * 10n ** BigInt(m[2]);
    return BigInt(t);
  };
  const limit = (v) => { if (v.toString().length > 100) throw new Error('too big'); return v; };
  function primary() {
    const t = take();
    if (t === '(') { const v = shift(); if (take() !== ')') throw new Error(')'); return v; }
    if (t === '-') return -power();
    if (t === '+') return power();
    if (t !== undefined && /^\d/.test(t)) return num(t);
    throw new Error('bad');
  }
  function power() {
    const base = primary();
    if (peek() === '^') {
      take();
      const exp = power(); // right-associative
      if (exp < 0n || exp > 4096n) throw new Error('exp');
      return limit(base ** exp);
    }
    return base;
  }
  function product() {
    let v = power();
    while (['*', '/', '%'].includes(peek())) {
      const op = take();
      const r = power();
      if (op === '*') v = limit(v * r);
      else if (r === 0n || (op === '/' && v % r !== 0n)) throw new Error('div');
      else v = op === '/' ? v / r : v % r;
    }
    return v;
  }
  function sum() {
    let v = product();
    while (peek() === '+' || peek() === '-') v = take() === '+' ? v + product() : v - product();
    return v;
  }
  function shift() {
    let v = sum();
    while (peek() === '<<' || peek() === '>>') {
      const op = take();
      const r = sum();
      if (r < 0n || r > 4096n) throw new Error('shift');
      v = op === '<<' ? limit(v << r) : v >> r;
    }
    return v;
  }
  try {
    const v = shift();
    return i === tokens.length ? v : null;
  } catch {
    return null;
  }
}

/** If the typed text is an arithmetic expression (not just a plain number), its value as a string. */
function expressionValue(input) {
  const t = String(input || '').trim();
  if (/^[0-9\s,_']+$/.test(t)) return null; // plain numbers are matched as typed
  const v = evalInteger(t);
  return v === null || v < 0n ? null : v.toString();
}

/**
 * Number questions can have a rule, so any correct number counts even if it
 * isn't on the list (it is then added to the list). Returns the number as a
 * canonical string, or null.
 */
/** Deterministic Miller-Rabin, exact for every n below 3.3 × 10^24 (and very reliable above). */
function isProbablePrime(n) {
  if (n < 2n) return false;
  const small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of small) if (n % p === 0n) return n === p;
  let d = n - 1n;
  let r = 0;
  while (d % 2n === 0n) { d /= 2n; r++; }
  const powmod = (b, e, m) => {
    let x = 1n;
    b %= m;
    while (e > 0n) { if (e & 1n) x = (x * b) % m; b = (b * b) % m; e >>= 1n; }
    return x;
  };
  outer: for (const a of small) {
    let x = powmod(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < r; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue outer;
    }
    return false;
  }
  return true;
}

function checkRule(rule, input) {
  const v = evalInteger(input);
  if (v === null || v < 0n) return null;
  const n = v;
  const isqrt = (v) => {
    if (v < 2n) return v;
    let x = BigInt(Math.floor(Math.sqrt(Number(v))));
    while (x * x > v) x--;
    while ((x + 1n) * (x + 1n) <= v) x++;
    return x;
  };
  let ok = false;
  if (rule === 'prime') {
    ok = isProbablePrime(n);
  } else if (rule === 'power-of-two') {
    ok = n > 0n && (n & (n - 1n)) === 0n;
  } else if (rule === 'perfect-square') {
    const r = isqrt(n);
    ok = r * r === n;
  } else if (rule === 'fibonacci') {
    // n is Fibonacci iff 5n²+4 or 5n²−4 is a perfect square
    const sq = (v) => { const r = isqrt(v); return r * r === v; };
    ok = sq(5n * n * n + 4n) || (n > 0n && sq(5n * n * n - 4n));
  } else if (rule === 'perfect-cube') {
    let r = BigInt(Math.round(Math.cbrt(Number(n))));
    while (r * r * r > n) r--;
    while ((r + 1n) ** 3n <= n) r++;
    ok = r * r * r === n;
  } else if (rule === 'triangular') {
    const v = 8n * n + 1n;
    const r = isqrt(v);
    ok = r * r === v;
  } else if (rule === 'perfect-number') {
    ok = [6n, 28n, 496n, 8128n, 33550336n, 8589869056n, 137438691328n, 2305843008139952128n].includes(n);
  }
  return ok ? n.toString() : null;
}

module.exports = {
  checkRule,
  evalInteger,
  expressionValue,
  TIERS,
  INVALID,
  LEVELS,
  PRIOR_PLAYERS,
  words,
  normalize,
  keysOf,
  fillerFor,
  distance,
  matchAnswer,
  buildIndex,
  shareOf,
  rankTiers,
  levelFor,
};
