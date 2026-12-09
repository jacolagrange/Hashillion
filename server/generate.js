'use strict';

const config = require('./config');

const SYSTEM = `You write questions for Hashillion, a daily computer science trivia game.
Each question is an open-ended prompt with MANY valid answers (at least 20, ideally 30-80).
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
  "answers":[{"answer":"Quicksort","aliases":["quick sort"],"weight":40}]}]`;

function extractJson(text) {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start < 0 || end < start) throw new Error('Claude did not return a JSON array');
  return JSON.parse(text.slice(start, end + 1));
}

/** Clean up a question so it is safe to store. Throws if it is unusable. */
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
    answers.push({ answer, aliases, weight });
  }
  if (answers.length < 3) throw new Error(`"${prompt}" needs at least 3 accepted answers`);
  const difficulty = ['easy', 'medium', 'hard'].includes(input.difficulty) ? input.difficulty : 'medium';
  const category = String(input.category || 'General').trim().slice(0, 40) || 'General';
  return { prompt, category, difficulty, answers };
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
      system: SYSTEM,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Claude API error ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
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

module.exports = { generateQuestions, sanitizeQuestion, extractJson };
