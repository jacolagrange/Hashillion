{
'use strict';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHARE_EMOJI = { o1: '🟦', ologn: '🟩', onlogn: '🟨', on2: '🟧', o2n: '🟥', onfact: '⬛', invalid: '⬜' };
const COLLISIONS = { o1: 0, ologn: 1, onlogn: 2, on2: 3, o2n: 5, onfact: 8, invalid: 0 };

let cfg = null;
let status = null;
let current = null;      // current question from the server
let deadline = 0;        // performance.now() when time runs out
let timerRaf = 0;
let submitting = false;
const seenTiers = [];    // tiers this session, for the progress dots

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

// ---------- complexity chart ----------

function lgamma(x) {
  // Lanczos approximation, good enough for drawing n!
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

/** Draw the six curves into an svg at its real pixel size. */
function drawChart(svg, { highlight = null, labels = true } = {}) {
  const W = svg.clientWidth || 400;
  const H = svg.clientHeight || 300;
  const narrow = W < 300;
  const m = labels ? { t: narrow ? 30 : 38, r: narrow ? 64 : 86, b: 14, l: 14 } : { t: 6, r: 6, b: 6, l: 6 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const N0 = 1;
  const N1 = 8;
  const YMAX = 40;
  const X = (n) => m.l + ((n - N0) / (N1 - N0)) * pw;
  const Y = (v) => m.t + ph - (Math.min(v, YMAX) / YMAX) * ph;
  const color = (id) => `var(--t-${id})`;
  let out = '';
  // axes
  out += `<line x1="${m.l}" y1="${m.t + ph}" x2="${m.l + pw}" y2="${m.t + ph}" stroke="var(--ink)" stroke-width="1.5"/>`;
  out += `<line x1="${m.l}" y1="${m.t}" x2="${m.l}" y2="${m.t + ph}" stroke="var(--ink)" stroke-width="1.5"/>`;
  const ends = [];
  for (const c of CURVES) {
    const pts = [];
    let end = null;
    for (let i = 0; i <= 120; i++) {
      const n = N0 + ((N1 - N0) * i) / 120;
      const v = c.f(n);
      pts.push(`${X(n).toFixed(1)},${Y(v).toFixed(1)}`);
      if (v >= YMAX) { end = { x: X(n), y: Y(YMAX), top: true }; break; }
    }
    if (!end) end = { x: X(N1), y: Y(c.f(N1)), top: false };
    const on = !highlight || highlight === c.id;
    const w = highlight === c.id ? 5 : highlight ? 2 : 3;
    out += `<polyline points="${pts.join(' ')}" fill="none" stroke="${color(c.id)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${on ? 1 : 0.28}"/>`;
    if (highlight === c.id) out += `<circle cx="${end.x}" cy="${end.y}" r="6" fill="${color(c.id)}"/>`;
    ends.push({ ...end, c, on });
  }
  if (labels) {
    const size = narrow ? 11 : 13;
    // Labels of curves leaving through the top: two alternating rows above the plot.
    ends.filter((e) => e.top).sort((a, b) => a.x - b.x).forEach((e, i) => {
      const y = m.t - 8 - (i % 2) * (size + 4);
      out += `<text x="${e.x}" y="${y}" text-anchor="middle" font-family="var(--mono)" font-weight="700" font-size="${size}" fill="${color(e.c.id)}" opacity="${e.on ? 1 : 0.4}">${e.c.label}</text>`;
    });
    // Labels on the right, pushed apart so they never overlap.
    const right = ends.filter((e) => !e.top).sort((a, b) => a.y - b.y);
    for (let i = 1; i < right.length; i++) right[i].ly = Math.max(right[i].y, (right[i - 1].ly ?? right[i - 1].y) + size + 4);
    right[0] && (right[0].ly = right[0].y);
    const bottom = m.t + ph + 4;
    for (let i = right.length - 1; i >= 0; i--) {
      const max = i === right.length - 1 ? bottom : right[i + 1].ly - size - 4;
      right[i].ly = Math.min(right[i].ly, max);
    }
    for (const e of right) {
      out += `<text x="${m.l + pw + 8}" y="${e.ly + size * 0.35}" font-family="var(--mono)" font-weight="700" font-size="${size}" fill="${color(e.c.id)}" opacity="${e.on ? 1 : 0.4}">${e.c.label}</text>`;
    }
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = out;
}

const heroRo = new ResizeObserver(() => drawChart($('heroChart')));
let miniTier = null;
const miniRo = new ResizeObserver(() => drawChart($('miniChart'), { highlight: miniTier, labels: false }));

// ---------- home ----------

function renderLegend() {
  $('legend').innerHTML = cfg.tiers.map((t) => `
    <div class="legend-row t-${esc(t.id)}">
      <span class="tier-badge">${esc(t.name)}</span>
      <span>${esc(t.label.split(':')[1]?.trim() || t.label)}</span>
      <span class="pts">${t.points}</span>
    </div>`).join('');
}

function renderHome() {
  $('diveNo').textContent = `Dive #${status.number}`;
  $('topDate').textContent = new Date(`${status.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const btn = $('startBtn');
  btn.disabled = false;
  if (status.finished) {
    btn.textContent = 'See your results';
    $('startNote').textContent = 'You finished today\'s dive.';
  } else if (status.started) {
    btn.textContent = `Continue at prompt ${status.position + 1}`;
    $('startNote').textContent = 'The clock kept running while you were away.';
  } else {
    btn.textContent = 'Start today\'s dive';
    $('startNote').textContent = '';
  }
}

$('startBtn').addEventListener('click', () => {
  if (status.finished) loadResults();
  else nextQuestion();
});

// ---------- play ----------

function renderDots(position) {
  $('dots').innerHTML = Array.from({ length: cfg.diveLength }, (_, i) => {
    const tier = seenTiers[i];
    const cls = i < position ? `dot done ${tier ? `t-${tier}` : ''}` : i === position ? 'dot now' : 'dot';
    return `<span class="${cls}"></span>`;
  }).join('');
}

async function nextQuestion() {
  try {
    const q = await api('POST', '/api/play/next');
    if (q.finished) return loadResults();
    current = q;
    show('play');
    $('qNum').textContent = `${q.position + 1} / ${q.total}`;
    $('qCat').textContent = q.category;
    $('qPrompt').textContent = q.prompt;
    $('score').textContent = `${q.score} pts`;
    renderDots(q.position);
    $('askArea').classList.remove('hidden');
    $('revealArea').classList.add('hidden');
    const input = $('answerInput');
    input.value = '';
    input.disabled = false;
    $('submitBtn').disabled = false;
    submitting = false;
    input.focus();
    deadline = performance.now() + q.secondsLeft * 1000;
    cancelAnimationFrame(timerRaf);
    tick();
  } catch (err) {
    toast(err.message);
  }
}

function tick() {
  const left = Math.max(0, (deadline - performance.now()) / 1000);
  $('timerBar').style.transform = `scaleX(${left / cfg.secondsPerQuestion})`;
  $('timerText').textContent = `${left.toFixed(1)} s`;
  $('timer').classList.toggle('low', left < 6);
  if (left <= 0) return submit(true);
  timerRaf = requestAnimationFrame(tick);
}

async function submit(timeout = false) {
  if (submitting || !current) return;
  const answer = timeout ? '' : $('answerInput').value.trim();
  if (!timeout && !answer) { $('answerInput').focus(); return; }
  submitting = true;
  cancelAnimationFrame(timerRaf);
  $('answerInput').disabled = true;
  $('submitBtn').disabled = true;
  try {
    const r = await api('POST', '/api/play/answer', { position: current.position, answer });
    seenTiers[current.position] = r.tier;
    reveal(r, answer);
  } catch (err) {
    if (err.data?.stale || err.data?.finished) return nextQuestion();
    toast(err.message);
    submitting = false;
    $('answerInput').disabled = false;
    $('submitBtn').disabled = false;
  }
}

function reveal(r, typed) {
  const tier = tierById(r.tier);
  $('askArea').classList.add('hidden');
  $('revealArea').classList.remove('hidden');
  const box = $('reveal');
  box.className = `reveal t-${tier.id}`;
  const big = $('rTier');
  big.textContent = r.timedOut ? 'Timeout' : tier.name;
  big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
  $('rPoints').textContent = `+${r.points} pts`;
  $('rLabel').textContent = r.timedOut ? 'Time ran out before you answered.' : tier.label;
  if (r.matched) {
    const same = r.matched.toLowerCase() === typed.toLowerCase();
    $('rYours').innerHTML = `You said <b class="mono">${esc(typed)}</b>${same ? '' : ` → counted as <b class="mono">${esc(r.matched)}</b>`}${r.sharePct != null ? ` · about ${esc(r.sharePct)}% of players` : ''}`;
  } else {
    $('rYours').innerHTML = typed ? `<b class="mono">${esc(typed)}</b> isn't on the accepted list.` : '';
  }
  $('rPopular').textContent = r.popular?.length ? `Most common: ${r.popular.join(', ')}` : '';
  $('score').textContent = `${r.score} pts`;
  renderDots(current.position + 1);
  miniTier = r.tier === 'invalid' ? null : r.tier;
  drawChart($('miniChart'), { highlight: miniTier, labels: false });
  $('nextBtn').textContent = r.finished ? 'See results →' : 'Next prompt →';
  $('nextBtn').focus();
}

$('answerForm').addEventListener('submit', (e) => { e.preventDefault(); submit(false); });
$('nextBtn').addEventListener('click', () => nextQuestion());

// ---------- results ----------

let lastResults = null;

async function loadResults() {
  try {
    const r = await api('GET', '/api/play/results');
    lastResults = r;
    renderResults(r);
    show('results');
  } catch (err) {
    toast(err.message);
  }
}

function renderResults(r) {
  $('resDive').textContent = `Dive #${r.number} · ${r.date}`;
  $('resLevel').textContent = r.level;
  $('resScore').innerHTML = `${r.score}<small>/${r.max}</small>`;
  const best = r.questions.reduce((a, q) => (q.points > a.points ? q : a), r.questions[0]);
  $('resSub').innerHTML = [
    `<span class="chip">${r.players} player${r.players === 1 ? '' : 's'} today</span>`,
    r.players > 1 ? `<span class="chip">Better than ${r.percentile}% of players</span>` : '',
    best && best.points > 0 ? `<span class="chip">Best pick: <b class="mono">${esc(best.yourAnswer)}</b></span>` : '',
  ].join('');
  $('buckets').innerHTML = r.questions.map((q, i) => {
    const tier = tierById(q.tier);
    const ghosts = COLLISIONS[q.tier] || 0;
    const chain = q.yourAnswer
      ? `<span class="entry"><span>${esc(q.yourAnswer)}</span></span>`
      : '<span class="entry"><span>timeout</span></span>';
    const coll = q.tier === 'o1'
      ? '<span class="no-coll">no collisions</span>'
      : Array.from({ length: ghosts }, () => '<span class="arrow">→</span><span class="ghost"></span>').join('');
    const popular = q.popular.map((p) => `
      <div class="bar-row"><span class="bar" style="--w:${Math.min(100, p.pct * 2)}%">${esc(p.answer)}</span><span class="pct">${esc(p.pct)}%</span></div>`).join('');
    const rare = q.rare.length ? q.rare.map((a) => `<span class="chip mono">${esc(a)}</span>`).join('') : '<span class="muted">None yet</span>';
    return `
      <div class="bucket t-${esc(tier.id)}">
        <div class="idx">[${i}]</div>
        <div class="body panel">
          <p class="b-prompt">${esc(q.prompt)}</p>
          <div class="chain">${chain}${coll}
            <span class="b-right"><span class="tier-badge">${esc(tier.name)}</span><span class="b-pts">${q.points}</span></span>
          </div>
          <details class="more">
            <summary>Answers for this prompt (${q.totalAnswers} accepted)</summary>
            <div class="more-grid">
              <div><h4>Most common</h4>${popular}</div>
              <div><h4>Rare answers you could have said</h4><div class="rare-list">${rare}</div></div>
            </div>
          </details>
        </div>
      </div>`;
  }).join('');
  startCountdown();
}

function shareText(r) {
  const squares = r.questions.map((q) => SHARE_EMOJI[q.tier] || '⬜').join('');
  return `${cfg.gameName} #${r.number} · ${r.score}/${r.max}\n${squares}\n${r.level}\n${location.origin}`;
}

$('shareBtn').addEventListener('click', async () => {
  if (!lastResults) return;
  const text = shareText(lastResults);
  try {
    await navigator.clipboard.writeText(text);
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
    $('countdown').textContent = `Next dive in ${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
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
    heroRo.observe($('heroChart'));
    miniRo.observe($('miniChart'));
    status = await api('GET', '/api/today');
    renderHome();
  } catch (err) {
    $('startBtn').textContent = 'Unavailable';
    $('startNote').textContent = err.message;
  }
})();
}
