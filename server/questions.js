'use strict';

// Validates and cleans a question before it goes into the database.
const RULES = ['prime', 'power-of-two', 'fibonacci', 'perfect-square', 'perfect-cube', 'triangular', 'perfect-number'];

function sanitizeQuestion(input) {
  const prompt = String(input.prompt || '').trim().slice(0, 200);
  if (!prompt) throw new Error('Question has no prompt');
  const seen = new Set();
  const answers = [];
  for (const a of Array.isArray(input.answers) ? input.answers : []) {
    const answer = String(a.answer || '').trim().slice(0, 80);
    if (!answer || seen.has(answer.toLowerCase())) continue;
    seen.add(answer.toLowerCase());
    const aliases = (Array.isArray(a.aliases) ? a.aliases : [])
      .map((s) => String(s).trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 10);
    const weight = Math.max(0.001, Math.min(100, Number(a.weight) || 1));
    const info = String(a.info || '').trim().slice(0, 240);
    const entry = { answer, aliases, weight };
    if (info) entry.info = info;
    if (a.pinned === true && !answers.some((x) => x.pinned)) entry.pinned = true;
    answers.push(entry);
  }
  if (answers.length < 3) throw new Error(`"${prompt}" needs at least 3 accepted answers`);
  const difficulty = ['easy', 'medium', 'hard'].includes(input.difficulty) ? input.difficulty : 'medium';
  const category = String(input.category || 'General').trim().slice(0, 40) || 'General';
  const out = { prompt, category, difficulty, answers };
  if (RULES.includes(input.rule)) out.rule = input.rule;
  return out;
}

module.exports = { sanitizeQuestion, RULES };
