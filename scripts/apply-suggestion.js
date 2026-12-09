'use strict';

/**
 * Run by .github/workflows/suggestions.yml when the repo owner replies to an
 * answer-suggestion issue. Reads the issue and the command, then adds the answer
 * to data/community.json. Writes the reply to reply.md and the outcome to $GITHUB_OUTPUT.
 *
 * Commands (first line of the comment):
 *   /o1 <explanation>   the new single O(1) answer (the old one becomes a normal rare answer)
 *   /logn  /nlogn  /n2  /2n  /nfact   add it in that tier (an explanation may follow)
 *   /reject             close without adding
 * Add ! to skip the "already counts" check, e.g. /logn!
 * Optional extra lines:  name: Proper Name    aliases: other spelling, another
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'data', 'community.json');
const TIER = { o1: 'o1', logn: 'ologn', nlogn: 'onlogn', n2: 'on2', '2n': 'o2n', nfact: 'onfact' };
const LABEL = { o1: 'O(1)', ologn: 'O(log n)', onlogn: 'O(n log n)', on2: 'O(n²)', o2n: 'O(2ⁿ)', onfact: 'O(n!)' };

function finish(result, reply, commitMessage) {
  fs.writeFileSync(path.join(ROOT, 'reply.md'), reply);
  if (commitMessage) fs.writeFileSync(path.join(ROOT, 'commit-message.txt'), commitMessage);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `result=${result}\n`);
  console.log(`${result}: ${reply}`);
  process.exit(0);
}

function section(body, name) {
  const m = body.replace(/\r/g, '').match(new RegExp(`### ${name}\\n+([^\\n]+)`));
  return m ? m[1].trim() : '';
}

const body = process.env.ISSUE_BODY || '';
const comment = (process.env.COMMENT_BODY || '').replace(/\r/g, '').trim();
const lines = comment.split('\n');
const cmd = lines[0].match(/^\/(o1|logn|nlogn|n2|2n|nfact|reject)(!?)\s*(.*)$/i);
if (!cmd) finish('error', 'Unknown command. Use `/o1 <explanation>`, `/logn`, `/nlogn`, `/n2`, `/2n`, `/nfact` or `/reject`.');
if (cmd[1].toLowerCase() === 'reject') finish('rejected', 'Thanks for the suggestion! This one was not added.');

const prompt = section(body, 'Question');
let answer = section(body, 'Suggested answer');
const tier = TIER[cmd[1].toLowerCase()];
const force = cmd[2] === '!';
const info = cmd[3].trim();
let aliases = [];
for (const line of lines.slice(1)) {
  const m = line.match(/^\s*(name|aliases)\s*:\s*(.+)$/i);
  if (!m) continue;
  if (m[1].toLowerCase() === 'name') answer = m[2].trim();
  else aliases = m[2].split(',').map((x) => x.trim()).filter(Boolean);
}
if (!prompt || !answer) finish('error', 'Could not read the question or the answer from this issue.');

const questions = require('../data/seed-questions');
const { matchAnswer } = require('../server/scoring');
const question = questions.find((x) => x.prompt === prompt);
if (!question) finish('error', `There is no question "${prompt}".`);
const suggested = section(body, 'Suggested answer');
if (aliases.length === 0 && suggested.toLowerCase() !== answer.toLowerCase()) aliases = [suggested];
if (!force) {
  const i = matchAnswer(answer, question.answers, question.prompt);
  if (i >= 0) finish('known', `This already counts as **${question.answers[i].answer}**. Reply \`/${cmd[1]}! …\` to add it as a separate answer anyway.`);
}

const entries = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const entry = { prompt, answer, tier };
if (aliases.length) entry.aliases = aliases;
if (info) entry.info = info;
const original = fs.readFileSync(FILE, 'utf8');
entries.push(entry);
fs.writeFileSync(FILE, JSON.stringify(entries, null, 2) + '\n');

// Check in a fresh process that the questions still load and the new answer is recognised.
const check = spawnSync(process.execPath, ['-e', `
  const qs = require('./data/seed-questions');
  const { matchAnswer } = require('./server/scoring');
  const q = qs.find((x) => x.prompt === ${JSON.stringify(prompt)});
  const i = q.answers.length - 1;
  for (const t of [q.answers[i].answer, ...(q.answers[i].aliases || [])]) {
    if (matchAnswer(t, q.answers, q.prompt) !== i) { console.error('"' + t + '" is matched by another answer'); process.exit(1); }
  }
`], { cwd: ROOT, encoding: 'utf8' });
if (check.status !== 0) {
  fs.writeFileSync(FILE, original);
  finish('error', `Could not add it: ${(check.stderr || '').trim().split('\n').pop()}`);
}

const old = tier === 'o1' ? question.answers.find((a) => a.pinned)?.answer : null;
finish('added',
  `Added **${answer}** as ${LABEL[tier]}${old ? ` (the new O(1); **${old}** moves down to a normal rare answer)` : ''}. ` +
  'Everyone gets it with `git pull`. Thanks!',
  `Add answer "${answer}" (${LABEL[tier]}) to "${prompt}"`);
