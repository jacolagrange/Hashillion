'use strict';

const config = require('./config');

const SYSTEM = `You write questions for Hashillion, a daily computer science trivia game.
The game focuses on low-level and systems computer science: algorithms and data structures,
computer architecture, CPU internals, pipelines, memory and caches, digital logic, C and C++,
assembly, operating systems, compilers, Linux, git and other developer tooling, networking.
Never write questions about front-end or web development (no JavaScript frameworks, CSS, HTML, HTTP status codes).
Each question is an open-ended prompt with MANY valid answers (at least 60, ideally 80-150).
Be exhaustive: include obscure, historical and well-known joke answers from CS culture.
Players score more for correct answers that few other players think of, so a good prompt
has a few obvious answers and a long tail of rarer but still verifiable ones.

Rules:
- Prompts start with "Name a" / "Name an" and are answerable in a few words.
- Every answer must be factually correct and unambiguous. Leave out anything doubtful.
- Give common alternative spellings or abbreviations as aliases (e.g. "JS" for "JavaScript").
- "weight" estimates how often players would say it: 100 = the first thing most people say,
  1 = only experts would think of it. Use the full range; most answers should be under 10.
- Avoid prompts whose answers are long phrases, and avoid duplicating the existing prompts.`;

const SCHEMA_HINT = `Reply with ONLY a JSON array, no prose, in this exact shape:
[{"prompt":"Name a ...","category":"Algorithms","difficulty":"easy|medium|hard",
  "answers":[{"answer":"Quicksort","aliases":["quick sort"],"weight":40},
    {"answer":"Stalin sort","aliases":["dropsort"],"weight":0.5,
     "info":"A joke algorithm that 'sorts' by deleting every element that is out of order."}]}]
Give every rare answer (weight under 2) an "info": one plain sentence saying what it is.
Mark exactly one iconic but genuinely rare answer with "pinned": true; it is the question's only O(1) answer.
Each question needs at least 60 accepted answers.`;

/** Send one message to Claude and return the text of the reply. */
async function askClaude(user, system = SYSTEM) {
  if (!config.anthropicKey) throw new Error('Set ANTHROPIC_API_KEY on the server to use Claude from the admin panel.');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': config.anthropicKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.anthropicModel,
      max_tokens: 16000,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Claude API error ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  return (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
}

/** A self-contained prompt to paste into any Claude chat (no API key needed). */
function chatPrompt({ topic, difficulty, count = 5, existing = [] }) {
  const n = Math.max(1, Math.min(10, Number(count) || 5));
  return [
    SYSTEM,
    '',
    `Write ${n} new question${n > 1 ? 's' : ''}.`,
    topic ? `Topic: ${topic}.` : 'Mix topics from the list above.',
    difficulty && difficulty !== 'any' ? `Difficulty: ${difficulty}.` : '',
    existing.length ? `Existing prompts to avoid:\n- ${existing.join('\n- ')}` : '',
    '',
    SCHEMA_HINT,
  ].filter((l) => l !== null).join('\n');
}

/** A prompt asking Claude for answers that are missing from a question's list. */
function expandPrompt(question) {
  return [
    'You maintain the answer list of a computer science trivia game question. Players score more for',
    'correct answers that few others give, so the list must contain EVERY valid answer, including',
    'obscure, historical, esoteric and well-known joke answers from CS culture.',
    '',
    `Prompt: ${question.prompt}`,
    '',
    `Already accepted (${question.answers.length}):`,
    question.answers.map((a) => [a.answer, ...(a.aliases || [])].join(' | ')).join('\n'),
    '',
    'List every correct answer that is MISSING, one per line, in this format:',
    'Answer|alternative name|abbreviation:weight',
    'weight = how often players would say it, 100 = everyone, 1 = rare, 0.1 = experts only.',
    'Also add missing alternative names for existing answers as: Existing answer|new alias:0',
    'Only include answers that are definitely correct. Reply with the lines only, no other text.',
  ].join('\n');
}

/**
 * Parse "Answer|alias:weight" lines (from Claude or the admin) against a question.
 * Lines whose answer already exists become new aliases for it.
 */
function parseAnswerLines(text, question) {
  const scoring = require('./scoring');
  const out = [];
  for (const raw of String(text).split('\n')) {
    const line = raw.replace(/^[-*•\d.)\s]+/, '').trim();
    if (!line || line.length > 300) continue;
    const cut = line.lastIndexOf(':');
    const hasWeight = cut > 0 && /^\s*[0-9]*\.?[0-9]+\s*$/.test(line.slice(cut + 1));
    const names = (hasWeight ? line.slice(0, cut) : line).split('|').map((x) => x.trim()).filter(Boolean);
    if (!names.length) continue;
    const weight = hasWeight ? Math.max(0.05, Math.min(100, Number(line.slice(cut + 1)))) : 0.5;
    const existing = scoring.matchAnswer(names[0], question.answers, question.prompt);
    out.push({ answer: names[0], aliases: names.slice(1), weight, existing: existing >= 0 ? question.answers[existing].answer : null });
  }
  return out;
}

function extractJson(text) {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start < 0 || end < start) throw new Error('Claude did not return a JSON array');
  return JSON.parse(text.slice(start, end + 1));
}

/** Clean up a question so it is safe to store. Throws if it is unusable. */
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
    const weight = Math.max(0.1, Math.min(100, Number(a.weight) || 1));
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

/**
 * Ask Claude for new questions.
 * @param {{topic?:string, difficulty?:string, count?:number, existing?:string[]}} opts
 */
async function generateQuestions({ topic, difficulty, count = 5, existing = [] }) {
  if (!config.anthropicKey) {
    throw new Error('Set ANTHROPIC_API_KEY on the server to generate questions with Claude.');
  }
  const n = Math.max(1, Math.min(10, Number(count) || 5));
  const user = [
    `Write ${n} new question${n > 1 ? 's' : ''}.`,
    topic ? `Topic: ${topic}.` : 'Mix topics across computer science.',
    difficulty && difficulty !== 'any' ? `Difficulty: ${difficulty}.` : '',
    existing.length ? `Existing prompts to avoid:\n- ${existing.slice(0, 150).join('\n- ')}` : '',
    SCHEMA_HINT,
  ].filter(Boolean).join('\n\n');

  const text = await askClaude(user, SYSTEM);
  const out = [];
  for (const raw of extractJson(text)) {
    try {
      out.push(sanitizeQuestion(raw));
    } catch {
      /* skip unusable question */
    }
  }
  if (!out.length) throw new Error('Claude returned no usable questions, try again.');
  return out;
}

module.exports = { generateQuestions, sanitizeQuestion, extractJson, askClaude, chatPrompt, expandPrompt, parseAnswerLines };
