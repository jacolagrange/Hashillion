{
'use strict';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHARE_EMOJI = { o1: '🟦', ologn: '🟩', onlogn: '🟨', on2: '🟧', o2n: '🟥', onfact: '⬛', invalid: '⬜' };
const COLLISIONS = { o1: 0, ologn: 1, onlogn: 2, on2: 3, o2n: 5, onfact: 8, invalid: 0 };
const TIER_ORDER = ['o1', 'ologn', 'onlogn', 'on2', 'o2n', 'onfact'];

let cfg = null;
let dive = null;         // null = today's daily dive, otherwise a practice dive key
let status = null;
let current = null;      // current question from the server
let deadline = 0;        // performance.now() when time runs out
let timerRaf = 0;
let submitting = false;
let tries = [];          // wrong answers on the current prompt
let seenTiers = [];      // tiers this dive, for the progress pins

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) { const err = new Error(data.error || `Request failed (${res.status})`); err.data = data; throw err; }
  return data;
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

function show(view) {
  for (const id of ['home', 'play', 'results']) $(id).classList.toggle('hidden', id !== view);
  window.scrollTo({ top: 0 });
}

const tierById = (id) => cfg.tiers.find((t) => t.id === id) || cfg.tiers[cfg.tiers.length - 1];

// ---------- hero: a live hash table ----------

const HV_COMMON = ['quicksort', 'linked list', 'mutex', 'TCP', 'binary search', 'stack', 'malloc', 'ALU', 'cache', 'git commit',
  'hash map', 'heap', 'Dijkstra', 'merge sort', 'Linux', 'pointer', 'recursion', 'RAM', 'semaphore', 'bubble sort', 'printf',
  'page table', 'BFS', 'DFS', 'deadlock', 'register', 'compiler', 'kernel', 'thread', 'array'];
const HV_RARE = ['Stalin sort', 'TempleOS', 'dancing links', 'pivot_root', 'Kogge-Stone', 'Duff\'s device', 'rerere', 'MMIX',
  'Plankalkül', 'UD2', 'HAMMER', 'Zobrist hashing', 'negabinary', 'Toffoli gate', 'Cheney\'s algorithm', 'SoftICE', 'SIMH'];
const HV_BUCKETS = 8;
let hvTable = [];
let hvCount = 0;
let hvTimer = 0;

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (const ch of str) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const hvTier = (len) => ['o1', 'ologn', 'onlogn', 'on2', 'o2n', 'onfact'][Math.min(5, Math.max(0, len - 1))];

function hvRender(hit, fresh, solo) {
  $('hvTable').innerHTML = hvTable.map((chain, i) => {
    const tier = hvTier(chain.length);
    const shown = chain;
    const nodes = shown.map((w, k) => {
      const isNew = i === hit && k === shown.length - 1 && fresh;
      return `<span class="hv-node t-${tier} ${isNew ? 'new' : ''} ${chain.length === 1 && solo && isNew ? 'o1' : ''}">${esc(w)}</span>`;
    }).join('');
    const more = '';
    const tag = i === hit && solo ? '<span class="hv-tag">O(1)</span>' : '';
    return `<div class="hv-row ${i === hit ? 'hit' : ''}"><span class="hv-addr">0x${(i * 8).toString(16).padStart(2, '0')}</span><span class="hv-chain">${more}${nodes}${tag}</span></div>`;
  }).join('');
  const collisions = hvTable.reduce((s, c) => s + Math.max(0, c.length - 1), 0);
  $('hvNote').textContent = `collisions: ${collisions}`;
}

function hvStep() {
  hvCount++;
  if (hvCount % 22 === 0) {
    // rehash: start over with an empty table
    hvTable = Array.from({ length: HV_BUCKETS }, () => []);
    $('hvWord').textContent = '"…"';
    $('hvHash').textContent = 'rehash';
    $('hvIdx').textContent = '–';
    hvRender(-1, false, false);
    return;
  }
  let word;
  const empty = hvTable.map((c, i) => (c.length ? -1 : i)).filter((i) => i >= 0);
  if (hvCount % 5 === 0 && empty.length) {
    // a rare answer: pick one that really hashes into an empty bucket
    word = HV_RARE.find((w) => empty.includes(fnv1a(w) % HV_BUCKETS)) || HV_RARE[hvCount % HV_RARE.length];
  } else {
    const used = new Set(hvTable.flat());
    const pool = HV_COMMON.filter((w) => !used.has(w));
    word = pool[Math.floor(Math.random() * pool.length)] || HV_COMMON[0];
  }
  const h = fnv1a(word);
  const idx = h % HV_BUCKETS;
  const solo = hvTable[idx].length === 0;
  hvTable[idx].push(word);
  $('hvWord').textContent = `"${word}"`;
  $('hvHash').textContent = `0x${h.toString(16).padStart(8, '0')}`;
  $('hvIdx').textContent = idx;
  hvRender(idx, true, solo);
}

function startHashViz() {
  hvTable = Array.from({ length: HV_BUCKETS }, () => []);
  hvRender(-1, false, false);
  clearInterval(hvTimer);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // pre-fill a little so it never looks empty
  for (let i = 0; i < 6; i++) hvStep();
  if (!reduced) hvTimer = setInterval(() => { if (!$('home').classList.contains('hidden')) hvStep(); }, 1400);
}

// ---------- oscilloscope ----------

function lgamma(x) {
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

const CURVES = [
  { id: 'onfact', label: 'O(n!)', f: (n) => Math.exp(lgamma(n + 1)) },
  { id: 'o2n', label: 'O(2ⁿ)', f: (n) => 2 ** n },
  { id: 'on2', label: 'O(n²)', f: (n) => n * n },
  { id: 'onlogn', label: 'O(n log n)', f: (n) => n * Math.log2(n) },
  { id: 'ologn', label: 'O(log n)', f: (n) => Math.log2(n) },
  { id: 'o1', label: 'O(1)', f: () => 1 },
];

let scopeTier = null;
function drawScope(svg) {
  const W = svg.clientWidth || 400;
  const H = svg.clientHeight || 280;
  const N0 = 1;
  const N1 = 8;
  const YMAX = 40;
  const pad = 10;
  const X = (n) => pad + ((n - N0) / (N1 - N0)) * (W - pad * 2);
  const Y = (v) => H - pad - (Math.min(v, YMAX) / YMAX) * (H - pad * 2);
  let out = '';
  for (let i = 0; i <= 10; i++) {
    const x = (W / 10) * i;
    out += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="rgba(120,255,190,${i === 5 ? 0.18 : 0.08})"/>`;
  }
  for (let i = 0; i <= 8; i++) {
    const y = (H / 8) * i;
    out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(120,255,190,${i === 4 ? 0.18 : 0.08})"/>`;
  }
  for (const c of CURVES) {
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const n = N0 + ((N1 - N0) * i) / 140;
      const v = c.f(n);
      pts.push(`${X(n).toFixed(1)},${Y(v).toFixed(1)}`);
      if (v >= YMAX) break;
    }
    const on = scopeTier === c.id;
    const col = `var(--t-${c.id})`;
    if (on) out += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="9" opacity=".22" stroke-linecap="round"/>`;
    out += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="${on ? 3.2 : 1.6}" opacity="${!scopeTier || on ? 1 : 0.22}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = out;
}

const scopeRo = new ResizeObserver(() => drawScope($('scopeSvg')));

// ---------- home ----------

function renderLegend() {
  $('legend').innerHTML = cfg.tiers.map((t) => `
    <div class="led-cell t-${esc(t.id)}">
      <span class="led ${t.id === 'invalid' ? 'off' : ''}"></span>
      <b>${esc(t.name)}</b>
      <span>${esc(t.label.split(':')[1]?.trim() || t.label)}</span>
      <span class="pts">${t.points} pts</span>
    </div>`).join('');
}

function renderHome() {
  $('diveNo').textContent = `Dive #${status.number}`;
  $('topDate').textContent = new Date(`${status.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const btn = $('startBtn');
  btn.disabled = false;
  if (status.finished) {
    $('startText').textContent = 'See your results';
    $('startNote').textContent = 'You finished today\'s dive.';
  } else if (status.started) {
    $('startText').textContent = `Continue at prompt ${status.position + 1}`;
    $('startNote').textContent = 'The clock kept running while you were away.';
  } else {
    $('startText').textContent = 'Start today\'s dive';
    $('startNote').textContent = '';
  }
}

$('startBtn').addEventListener('click', () => {
  dive = null;
  seenTiers = [];
  current = null;
  if (status.finished) loadResults();
  else nextQuestion();
});

// ---------- random dive: topic picker ----------

let topicList = [];
const loadSaved = () => { try { return JSON.parse(localStorage.getItem('hashillion.topics') || 'null'); } catch { return null; } };
const saveTopics = (ids) => { try { localStorage.setItem('hashillion.topics', JSON.stringify(ids)); } catch { /* private mode */ } };
const chosenTopics = () => [...document.querySelectorAll('#topicList input:checked')].map((i) => i.value);

function updatePickerNote() {
  const ids = chosenTopics();
  const n = topicList.filter((t) => ids.includes(t.id)).reduce((s, t) => s + t.count, 0);
  $('pickerStart').disabled = n < cfg.diveLength;
  $('pickerNote').textContent = !ids.length ? 'Pick at least one topic.'
    : n < cfg.diveLength ? `Only ${n} questions in these topics, pick a few more.`
    : `${n} questions to draw from.`;
}

async function openPicker() {
  try {
    if (!topicList.length) topicList = (await api('GET', '/api/topics')).topics;
  } catch (err) { return toast(err.message); }
  const saved = loadSaved();
  $('topicList').innerHTML = topicList.map((t) => `
    <label class="topic">
      <input type="checkbox" value="${esc(t.id)}" ${!saved || saved.includes(t.id) ? 'checked' : ''}>
      <span class="box"></span><span class="name">${esc(t.name)}</span><span class="count">${t.count}</span>
    </label>`).join('');
  updatePickerNote();
  $('picker').classList.remove('hidden');
  $('sheetBg').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  $('pickerStart').focus({ preventScroll: true });
  $('picker').scrollTop = 0;
}

function closePicker() {
  $('picker').classList.add('hidden');
  $('sheetBg').classList.add('hidden');
  document.body.style.overflow = '';
}

async function startPractice() {
  const ids = chosenTopics();
  saveTopics(ids);
  try {
    const r = await api('POST', '/api/practice/new', { topics: ids });
    closePicker();
    dive = r.dive;
    seenTiers = [];
    current = null;
    nextQuestion();
  } catch (err) { toast(err.message); }
}

$('topicList').addEventListener('change', updatePickerNote);
$('topicsAll').addEventListener('click', () => { document.querySelectorAll('#topicList input').forEach((i) => { i.checked = true; }); updatePickerNote(); });
$('topicsNone').addEventListener('click', () => { document.querySelectorAll('#topicList input').forEach((i) => { i.checked = false; }); updatePickerNote(); });
$('pickerClose').addEventListener('click', closePicker);
$('pickerStart').addEventListener('click', startPractice);
$('practiceBtn').addEventListener('click', openPicker);
$('againBtn').addEventListener('click', openPicker);

// ---------- the dive: 10 m per point, 7,000 m for a perfect 700 ----------

const LAYERS = ['Userland', 'Libraries', 'System calls', 'Kernel', 'Drivers', 'Firmware', 'Microcode', 'Silicon'];
const METERS_PER_POINT = 10;
const MAX_DEPTH = 7000;
let shownDepth = 0;

function renderShaft() {
  const shaft = $('shaft');
  shaft.querySelectorAll('.layer').forEach((n) => n.remove());
  LAYERS.forEach((name, i) => {
    const el = document.createElement('div');
    el.className = 'layer';
    el.style.setProperty('--i', i);
    el.innerHTML = `<b>${esc(name)}</b>${i * 1000} m`;
    el.dataset.i = i;
    shaft.append(el);
  });
}

const layerAt = (m) => LAYERS[Math.min(LAYERS.length - 1, Math.floor(m / 1000))];

function setDepth(points, animate = true) {
  const target = Math.min(MAX_DEPTH, points * METERS_PER_POINT);
  const from = shownDepth;
  shownDepth = target;
  const pct = (target / MAX_DEPTH) * 100;
  const probe = $('probe');
  if (!animate) probe.style.transition = 'none';
  probe.style.setProperty('--p', pct);
  if (!animate) { void probe.offsetWidth; probe.style.transition = ''; }
  $('shaft').querySelectorAll('.layer').forEach((el) => el.classList.toggle('passed', Number(el.dataset.i) * 1000 <= target));
  $('depthLayer').textContent = layerAt(target).toUpperCase();
  // the board scrolls up as you go deeper
  document.body.style.backgroundPosition = `0 ${-target / 6}px, 0 ${-target / 6}px, 0 0`;
  // count the meters up, and let a few bubbles rise
  const start = performance.now();
  const step = (now) => {
    const t = animate ? Math.min(1, (now - start) / 1100) : 1;
    const v = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
    $('depthM').textContent = `${v.toLocaleString('en-US')} m`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (animate && target > from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const b = document.createElement('span');
        b.className = 'bubble';
        b.style.top = `calc(${pct}% - ${i * 6}px)`;
        if (innerWidth <= 760) { b.style.top = '-4px'; b.style.left = `calc(${pct}% + ${i * 3}px)`; }
        b.style.setProperty('--dx', `${(Math.random() * 14 - 7).toFixed(1)}px`);
        $('shaft').append(b);
        setTimeout(() => b.remove(), 1500);
      }, 120 + i * 140);
    }
  }
}

// ---------- play ----------

function renderPins(position) {
  $('pins').innerHTML = Array.from({ length: cfg.diveLength }, (_, i) => {
    const tier = seenTiers[i];
    const cls = i < position ? `pin done t-${tier || 'invalid'}` : i === position ? 'pin now' : 'pin';
    return `<span class="${cls}"><span class="pad"></span><span class="silk">${i + 1}</span></span>`;
  }).join('');
}

function renderTimerLeds() {
  $('timer').innerHTML = Array.from({ length: cfg.secondsPerQuestion }, () => '<span class="led"></span>').join('');
}

function renderTries() {
  $('tries').innerHTML = tries.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
}

function lcd(line, isError = false) {
  $('lcdLine2').textContent = line;
  const box = $('lcd');
  box.classList.remove('err');
  if (isError) { void box.offsetWidth; box.classList.add('err'); }
}

async function nextQuestion() {
  try {
    const q = await api('POST', '/api/play/next', dive ? { dive } : undefined);
    if (q.finished) return loadResults();
    const first = !current || $('play').classList.contains('hidden');
    current = q;
    show('play');
    if (first) setDepth(q.score, false);
    const mod = $('module');
    mod.classList.remove('descend'); void mod.offsetWidth; mod.classList.add('descend');
    $('qRef').textContent = `${dive ? 'Random · ' : ''}${q.position + 1} / ${q.total}`;
    $('qCat').textContent = q.category;
    $('qDiff').textContent = q.difficulty;
    $('qPrompt').textContent = q.prompt;
    $('score').textContent = q.score;
    renderPins(q.position);
    tries = [];
    renderTries();
    $('askArea').classList.remove('hidden');
    $('revealArea').classList.add('hidden');
    const input = $('answerInput');
    input.value = '';
    input.disabled = false;
    $('submitBtn').disabled = false;
    submitting = false;
    lcd('READY');
    input.focus();
    deadline = performance.now() + q.secondsLeft * 1000;
    cancelAnimationFrame(timerRaf);
    tick();
  } catch (err) {
    toast(err.message);
  }
}

let lastLit = -1;
function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  const lit = Math.ceil(left);
  if (lit !== lastLit) {
    lastLit = lit;
    const color = left <= 5 ? 'var(--t-onfact)' : left <= 10 ? 'var(--t-on2)' : 'var(--t-ologn)';
    [...$('timer').children].forEach((led, i) => {
      const on = i < lit;
      led.classList.toggle('off', !on);
      led.style.setProperty('--t', color);
    });
  }
  $('timerText').textContent = `${left.toFixed(1)} s`;
  if (left <= 0) return submit(true);
  timerRaf = requestAnimationFrame(tick);
}

async function submit(timeout = false) {
  if (!current) return;
  if (submitting) { if (timeout) setTimeout(() => submit(true), 250); return; }
  const input = $('answerInput');
  const answer = timeout ? '' : input.value.trim();
  if (!timeout && !answer) { input.focus(); return; }
  if (!timeout && tries.some((t) => t.toLowerCase() === answer.toLowerCase())) {
    lcd(`ERR: already tried "${answer}"`, true);
    input.select();
    return;
  }
  submitting = true;
  if (timeout) cancelAnimationFrame(timerRaf);
  $('submitBtn').disabled = true;
  lcd(timeout ? 'TIME UP' : 'HASHING…');
  try {
    const r = await api('POST', '/api/play/answer', { position: current.position, answer, dive });
    if (r.retry) {
      submitting = false;
      tries.push(answer);
      renderTries();
      lcd(`ERR: "${answer}" not accepted. Try again`, true);
      input.value = '';
      $('submitBtn').disabled = false;
      input.focus();
      if (performance.now() >= deadline) submit(true);
      return;
    }
    cancelAnimationFrame(timerRaf);
    seenTiers[current.position] = r.tier;
    reveal(r, answer);
  } catch (err) {
    submitting = false;
    $('submitBtn').disabled = false;
    if (err.data?.stale || err.data?.finished) return nextQuestion();
    toast(err.message);
    if (timeout) setTimeout(() => submit(true), 1000);
  }
}

function reveal(r, typed) {
  const tier = tierById(r.tier);
  $('askArea').classList.add('hidden');
  $('revealArea').classList.remove('hidden');
  $('verdict').className = `verdict t-${tier.id}`;
  const big = $('vTier');
  big.textContent = tier.name;
  big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
  $('vPts').textContent = `+${r.points} pts`;
  if (r.timedOut) {
    $('vLabel').textContent = tries.length ? `Time ran out. You tried ${tries.length} answer${tries.length === 1 ? '' : 's'} that weren't accepted.` : 'Time ran out before you answered.';
    $('vYours').textContent = '';
  } else {
    $('vLabel').textContent = tier.label;
    const same = r.matched && r.matched.toLowerCase() === typed.toLowerCase();
    $('vYours').innerHTML = `You said <b>${esc(typed)}</b>${same || !r.matched ? '' : ` (counted as <b>${esc(r.matched)}</b>)`}${r.sharePct != null ? ` · about ${esc(r.sharePct)}% of players` : ''}`;
  }
  $('vPop').textContent = r.info ? r.info : (r.popular?.length ? `Most common: ${r.popular.join(', ')}` : '');
  $('score').textContent = r.score;
  setDepth(r.score);
  $('vDepth').textContent = r.points ? `▼ ${r.points * METERS_PER_POINT} m deeper` : 'no descent';
  $('scopeCh').textContent = `CH1 ${tier.id === 'invalid' ? 'NO SIGNAL' : tier.name}`;
  renderPins(current.position + 1);
  scopeTier = tier.id === 'invalid' ? null : tier.id;
  drawScope($('scopeSvg'));
  $('nextBtn').textContent = r.finished ? 'See your hash table →' : 'Next prompt →';
  $('nextBtn').focus();
}

$('answerForm').addEventListener('submit', (e) => { e.preventDefault(); submit(false); });
$('nextBtn').addEventListener('click', () => nextQuestion());

// ---------- results ----------

let lastResults = null;

async function loadResults() {
  try {
    const r = await api('GET', `/api/play/results${dive ? `?dive=${encodeURIComponent(dive)}` : ''}`);
    lastResults = r;
    r.questions.forEach((q, i) => { seenTiers[i] = q.tier; });
    renderResults(r);
    show('results');
  } catch (err) {
    toast(err.message);
  }
}

const GND = '<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M11 0v8M3 8h16M6 12h10M9 16h4" stroke="var(--silk-dim)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

function renderResults(r) {
  $('resDive').textContent = r.practice ? 'Random dive' : `Dive #${r.number} · ${r.date}`;
  $('resLevel').textContent = r.level;
  $('resScore').innerHTML = `${r.score}<small>/${r.max}</small>`;
  const best = r.questions.reduce((a, q) => (q.points > a.points ? q : a), r.questions[0]);
  const o1 = r.questions.filter((q) => q.tier === 'o1').length;
  $('resSub').innerHTML = [
    r.practice ? '<span class="chip">practice: doesn\'t affect the daily stats</span>' : `<span class="chip">${r.players} player${r.players === 1 ? '' : 's'} today</span>`,
    !r.practice && r.players > 1 ? `<span class="chip">beat ${r.percentile}% of players</span>` : '',
    `<span class="chip" style="color:var(--t-o1);border-color:var(--t-o1)">▼ ${(r.score * METERS_PER_POINT).toLocaleString('en-US')} m · ${esc(layerAt(r.score * METERS_PER_POINT))}</span>`,
    o1 ? `<span class="chip t-o1" style="color:var(--t-o1);border-color:var(--t-o1)">${o1}× O(1)</span>` : '',
    best && best.points > 0 ? `<span class="chip">best pick: ${esc(best.matched || best.yourAnswer)}</span>` : '',
  ].join('');

  const slots = r.questions.map((_, i) => `
    <div class="slot"><span><b>[${i}]</b><span class="addr">0x${(i * 8).toString(16).padStart(2, '0').toUpperCase()}</span></span><span class="ptr"></span></div>`).join('');
  const rows = r.questions.map((q, i) => {
    const tier = tierById(q.tier);
    const ghosts = COLLISIONS[q.tier] || 0;
    let chain;
    if (q.tier === 'invalid') {
      chain = `<span class="node t-invalid"><span class="val">${q.yourAnswer ? esc(q.yourAnswer) : 'timeout'}</span><span class="nx"></span></span><span class="wire"></span><span class="gnd">${GND}<span>SEGFAULT</span></span>`;
    } else {
      chain = `<span class="node t-${esc(tier.id)}"><span class="val">${esc(q.matched || q.yourAnswer)}</span><span class="nx"></span></span>`;
      // every collision is a real node in the chain; nodes shrink so the list always fits
      for (let g = 0; g < ghosts; g++) chain += '<span class="wire"></span><span class="coll" title="another player"><span class="nx"></span></span>';
      chain += `<span class="wire"></span><span class="gnd">${GND}<span>${ghosts ? 'NULL' : 'NO COLLISION'}</span></span>`;
    }
    return `
      <button class="row" data-q="${i}" aria-label="Show all answers for: ${esc(q.prompt)}">
        <span class="row-prompt"><span>${esc(q.prompt)}</span><span class="more">${q.totalAnswers} answers ›</span></span>
        <span class="chain">${chain}</span>
        <span class="row-score t-${esc(tier.id)}"><span class="tier-badge">${esc(tier.name)}</span><span class="p">${q.points}</span></span>
      </button>`;
  }).join('');
  $('ht').innerHTML = `<div class="ht-array">${slots}</div>${rows}`;
  startCountdown();
}

$('ht').addEventListener('click', (e) => {
  const row = e.target.closest('[data-q]');
  if (row) openSheet(Number(row.dataset.q));
});

// ---------- answer sheet ----------

let sheetQ = null;
let lastFocus = null;

function openSheet(i) {
  sheetQ = lastResults.questions[i];
  lastFocus = document.activeElement;
  $('sheetRef').textContent = `BUCKET [${i}] · ${sheetQ.category.toUpperCase()}`;
  $('sheetTitle').textContent = sheetQ.prompt;
  const counts = Object.fromEntries(TIER_ORDER.map((t) => [t, 0]));
  for (const a of sheetQ.all) counts[a.tier] = (counts[a.tier] || 0) + 1;
  $('sheetSum').innerHTML = TIER_ORDER.map((t) => `<span class="tier-badge t-${t}">${esc(tierById(t).name)} <span class="muted">${counts[t]}</span></span>`).join('');
  $('sheetSearch').value = '';
  $('suggestForm').classList.add('hidden');
  $('suggestOpen').classList.remove('hidden');
  renderSheetList();
  $('sheet').classList.remove('hidden');
  $('sheetBg').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  $('sheetClose').focus();
}

function renderSheetList() {
  const term = $('sheetSearch').value.trim().toLowerCase();
  const list = sheetQ.all.filter((a) => !term || a.answer.toLowerCase().includes(term) || (a.info || '').toLowerCase().includes(term));
  if (!list.length) {
    $('sheetList').innerHTML = '<p class="muted">No accepted answer matches that. Think it should count? Suggest it below.</p>';
    return;
  }
  // Rarest (best) first.
  $('sheetList').innerHTML = TIER_ORDER.map((t) => {
    const items = list.filter((a) => a.tier === t);
    if (!items.length) return '';
    const tier = tierById(t);
    return `
      <section class="tier-group t-${t}">
        <h3><span class="tier-badge">${esc(tier.name)}</span><span class="silk">${tier.points} pts · ${items.length}</span></h3>
        ${items.map((a) => `
          <div class="ans ${a.mine ? 'mine' : ''}">
            <span class="nm">${esc(a.answer)}</span><span class="pct">${a.pct < 0.1 ? '<0.1' : esc(a.pct)}%</span>
            ${a.info ? `<span class="info">${esc(a.info)}</span>` : ''}
          </div>`).join('')}
      </section>`;
  }).join('');
}

function closeSheet() {
  $('sheet').classList.add('hidden');
  $('sheetBg').classList.add('hidden');
  document.body.style.overflow = '';
  lastFocus?.focus();
}

$('sheetSearch').addEventListener('input', renderSheetList);

// "Missing an answer?": the game checks it first, then opens a pre-filled GitHub issue.
$('suggestOpen').addEventListener('click', () => {
  $('suggestOpen').classList.add('hidden');
  $('suggestForm').classList.remove('hidden');
  $('suggestAnswer').value = $('sheetSearch').value.trim();
  $('suggestNote').value = '';
  $('suggestMsg').textContent = 'Opens a pre-filled GitHub issue. You need a GitHub account.';
  $('suggestAnswer').focus();
});
$('suggestForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const answer = $('suggestAnswer').value.trim();
  if (!answer || !sheetQ) return;
  const tab = window.open('', '_blank'); // opened now so pop-up blockers allow it
  try {
    const r = await fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: sheetQ.prompt, answer, note: $('suggestNote').value }),
    }).then((x) => x.json());
    if (r.known) {
      tab?.close();
      $('suggestMsg').textContent = `That already counts, as “${r.known}”.`;
    } else if (r.url) {
      if (tab) tab.location = r.url; else location.href = r.url;
      $('suggestMsg').textContent = 'Thanks! Submit the issue on GitHub to send it.';
    } else {
      tab?.close();
      $('suggestMsg').textContent = r.error || 'Something went wrong.';
    }
  } catch {
    tab?.close();
    $('suggestMsg').textContent = 'Could not reach the game server.';
  }
});
$('sheetClose').addEventListener('click', closeSheet);
$('sheetBg').addEventListener('click', () => { closeSheet(); closePicker(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('sheet').classList.contains('hidden')) closeSheet();
  if (!$('picker').classList.contains('hidden')) closePicker();
});

function shareText(r) {
  const squares = r.questions.map((q) => SHARE_EMOJI[q.tier] || '⬜').join('');
  return `${cfg.gameName} ${r.practice ? 'random dive' : `#${r.number}`} · ${r.score}/${r.max}\n${squares}\n▼ ${(r.score * METERS_PER_POINT).toLocaleString('en-US')} m (${layerAt(r.score * METERS_PER_POINT)}) · ${r.level}\n${location.origin}`;
}

$('shareBtn').addEventListener('click', async () => {
  if (!lastResults) return;
  try {
    await navigator.clipboard.writeText(shareText(lastResults));
    toast('Result copied, paste it anywhere');
  } catch {
    toast('Could not copy, select the text instead');
  }
});

let countdownTimer = 0;
function startCountdown() {
  clearInterval(countdownTimer);
  const update = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone: cfg.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const left = 86400 - (Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second));
    const h = Math.floor(left / 3600);
    const m = Math.floor((left % 3600) / 60);
    const s = left % 60;
    $('countdown').textContent = `next dive in ${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  };
  update();
  countdownTimer = setInterval(update, 1000);
}

// ---------- boot ----------

(async () => {
  try {
    cfg = await api('GET', '/api/config');
    document.title = cfg.gameName;
    $('brand').textContent = cfg.gameName;
    $('footName').textContent = cfg.gameName;
    renderLegend();
    renderTimerLeds();
    renderShaft();
    startHashViz();
    scopeRo.observe($('scopeSvg'));
    status = await api('GET', '/api/today');
    renderHome();
  } catch (err) {
    $('startText').textContent = 'Unavailable';
    $('startNote').textContent = err.message;
  }
// Updating from the browser (only on the computer running the game).
(() => {
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
  const box = $('update'), msg = $('updateMsg'), btn = $('updateBtn');
  box.classList.remove('hidden');
  let behind = 0;
  const waitAndReload = async () => {
    msg.textContent = 'Restarting…';
    await new Promise((r) => setTimeout(r, 1500));
    for (let i = 0; i < 60; i++) {
      try { if ((await fetch('/api/config', { cache: 'no-store' })).ok) return location.reload(); } catch {}
      await new Promise((r) => setTimeout(r, 700));
    }
    msg.textContent = 'The server did not come back. Run npm start again.';
  };
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      if (!behind) {
        msg.textContent = 'Checking…';
        const r = await fetch('/api/update', { cache: 'no-store' }).then((x) => x.json());
        if (r.error) msg.textContent = r.error;
        else if (r.behind) {
          behind = r.behind;
          msg.textContent = `${r.behind} update${r.behind > 1 ? 's' : ''} available`;
          btn.textContent = 'Update now';
        } else msg.textContent = `Up to date (${r.version})`;
      } else {
        msg.textContent = 'Updating…';
        const r = await fetch('/api/update', { method: 'POST' }).then((x) => x.json());
        if (r.error) msg.textContent = r.error;
        else if (r.restarting) return waitAndReload();
        else msg.textContent = 'Updated. Stop the server (Ctrl+C) and run npm start to finish.';
      }
    } catch {
      msg.textContent = 'Could not reach the game server.';
    }
    btn.disabled = false;
  });
})();

})();
}

