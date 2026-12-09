'use strict';

/**
 * Rarity tiers, named after time complexities: a common answer is slow (O(n!)),
 * an answer almost nobody gave is constant time (O(1)).
 * `max` is the upper bound (exclusive) of the answer's share of all answers.
 * Ordered rarest first.
 */
const TIERS = [
  { id: 'o1', name: 'O(1)', label: 'Constant time: almost nobody said that', points: 100, max: 0.005 },
  { id: 'ologn', name: 'O(log n)', label: 'Logarithmic: a rare find', points: 80, max: 0.02 },
  { id: 'onlogn', name: 'O(n log n)', label: 'Linearithmic: nicely uncommon', points: 60, max: 0.05 },
  { id: 'on2', name: 'O(n²)', label: 'Quadratic: a fair few said it', points: 40, max: 0.10 },
  { id: 'o2n', name: 'O(2ⁿ)', label: 'Exponential: popular pick', points: 25, max: 0.20 },
  { id: 'onfact', name: 'O(n!)', label: 'Factorial: everyone said that', points: 10, max: Infinity },
];

const INVALID = { id: 'invalid', name: 'Segfault', label: 'Not an accepted answer', points: 0 };

/** Number of imaginary players whose answers come from the popularity priors. */
const PRIOR_PLAYERS = 100;

/** Rank titles for a total score (max 700). */
const LEVELS = [
  { min: 0, name: 'Hello World' },
  { min: 150, name: 'Junior Dev' },
  { min: 300, name: 'Senior Dev' },
  { min: 450, name: 'Staff Engineer' },
  { min: 580, name: 'Distinguished Engineer' },
  { min: 660, name: 'Turing Laureate' },
];

/** Normalise a typed answer so small differences don't matter. */
function normalize(input) {
  return String(input || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^(the|a|an)\s+/, '')
    .replace(/[^a-z0-9+#]/g, '');
}

/** Levenshtein distance with an early exit once it exceeds `limit`. */
function distance(a, b, limit = 3) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > limit) return limit + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** How many typos we forgive for an answer of this length. Numbers must be exact. */
function typoAllowance(key) {
  if (/^[0-9]+$/.test(key)) return 0;
  if (key.length >= 9) return 2;
  if (key.length >= 5) return 1;
  return 0;
}

/**
 * Find which accepted answer (if any) a typed answer refers to.
 * @param {string} input typed answer
 * @param {{answer:string, aliases?:string[]}[]} answers accepted answers
 * @returns {number} index into answers, or -1
 */
function matchAnswer(input, answers) {
  const key = normalize(input);
  if (!key) return -1;
  // Exact match first, on the answer or any alias.
  for (let i = 0; i < answers.length; i++) {
    const keys = [answers[i].answer, ...(answers[i].aliases || [])].map(normalize);
    if (keys.includes(key)) return i;
  }
  // Then forgive small typos, picking the closest candidate.
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < answers.length; i++) {
    for (const k of [answers[i].answer, ...(answers[i].aliases || [])].map(normalize)) {
      const allowed = Math.min(typoAllowance(k), typoAllowance(key));
      if (!allowed) continue;
      const d = distance(key, k, allowed);
      if (d <= allowed && d < bestDist) {
        best = i;
        bestDist = d;
      }
    }
  }
  return best;
}

/**
 * Share of players that gave this answer, blending popularity priors with real answers.
 * With few real players the priors decide; as more people play, real data takes over.
 * @param {number} weight prior weight of the answer
 * @param {number} totalWeight sum of prior weights of all accepted answers
 * @param {number} count real players who gave this answer (excluding the current one)
 * @param {number} total real valid answers to this question (excluding the current one)
 */
function shareOf(weight, totalWeight, count, total) {
  const prior = totalWeight > 0 ? (weight / totalWeight) * PRIOR_PLAYERS : 0;
  return (prior + count) / (PRIOR_PLAYERS + total);
}

function tierFor(share) {
  return TIERS.find((t) => share < t.max) || TIERS[TIERS.length - 1];
}

function levelFor(score) {
  let level = LEVELS[0];
  for (const l of LEVELS) if (score >= l.min) level = l;
  return level;
}

module.exports = {
  TIERS,
  INVALID,
  LEVELS,
  PRIOR_PLAYERS,
  normalize,
  distance,
  matchAnswer,
  shareOf,
  tierFor,
  levelFor,
};
