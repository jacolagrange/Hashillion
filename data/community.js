'use strict';

const { rankTiers } = require('../server/scoring');

/**
 * Answers approved from GitHub suggestions live in data/community.json:
 *   [{ "prompt": "...", "answer": "Haiku", "aliases": ["haiku os"], "tier": "ologn", "info": "..." }]
 * The tier is turned into a weight that lands the answer in that tier.
 * Tier "o1" makes it the question's single O(1) answer; the old one drops to a normal rare answer.
 * New answers are always appended, so existing answer positions never change.
 */
const TIERS = ['o1', 'ologn', 'onlogn', 'on2', 'o2n', 'onfact'];

function weightFor(question, tier) {
  const weights = question.answers.filter((a) => !a.pinned).map((a) => a.weight).sort((a, b) => b - a);
  const rarest = weights[weights.length - 1] || 1;
  // Just below the rarest answer: O(log n) is the rarest group, O(1) is rarer still.
  if (tier === 'o1') return Math.round(rarest * 0.9 * 10000) / 10000;
  if (tier === 'ologn' || !weights.length) return Math.round(rarest * 0.95 * 10000) / 10000;
  const tiers = rankTiers(weights.length + 1);
  const ranks = tiers.map((t, r) => (t === tier ? r : -1)).filter((r) => r >= 0);
  const mid = ranks[Math.floor(ranks.length / 2)] ?? weights.length;
  const above = weights[mid - 1] ?? weights[0] * 1.1;
  const below = weights[mid] ?? above * 0.9;
  return Math.round(((above + below) / 2) * 1000) / 1000;
}

function applyCommunity(questions, entries) {
  for (const e of entries) {
    const question = questions.find((x) => x.prompt === e.prompt);
    if (!question) throw new Error(`community.json: unknown question "${e.prompt}"`);
    if (!TIERS.includes(e.tier)) throw new Error(`community.json: unknown tier "${e.tier}" for "${e.answer}"`);
    if (question.answers.some((a) => a.answer.toLowerCase() === e.answer.toLowerCase())) {
      throw new Error(`community.json: "${e.answer}" is already an answer to "${e.prompt}"`);
    }
    const answer = { answer: e.answer, aliases: e.aliases || [], weight: weightFor(question, e.tier) };
    if (e.info) answer.info = e.info;
    if (e.tier === 'o1') {
      // The old O(1) answer becomes a normal rare answer: O(log n).
      const old = question.answers.find((a) => a.pinned);
      if (old) {
        old.weight = weightFor(question, 'ologn');
        delete old.pinned;
      }
      answer.pinned = true;
    }
    question.answers.push(answer);
  }
}

module.exports = { applyCommunity, weightFor, TIERS };
