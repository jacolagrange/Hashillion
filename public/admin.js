{
'use strict';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let me = null;
let questions = [];
let dives = [];
let editing = null;     // { date, ids: [] } for the dive editor
let generated = [];     // preview of generated questions

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) { const err = new Error(data.error || `Request failed (${res.status})`); err.data = data; err.status = res.status; throw err; }
  return data;
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2800);
}

const qById = (id) => questions.find((x) => x.id === id);
const addDays = (date, n) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const niceDate = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

/** "Answer|alias|alias:weight # explanation" per line <-> answers array */
function answersToText(answers) {
  return answers.map((a) => `${a.pinned ? '* ' : ''}${[a.answer, ...(a.aliases || [])].join('|')}:${+Number(a.weight).toFixed(2)}${a.info ? ` # ${a.info}` : ''}`).join('\n');
}
function textToAnswers(text) {
  let pinnedSeen = false;
  return text.split('\n').map((line) => line.trim()).filter(Boolean).map((raw) => {
    const isPinned = raw.startsWith('* ');
    const line = isPinned ? raw.slice(2).trim() : raw;
    const hash = line.indexOf(' # ');
    const info = hash >= 0 ? line.slice(hash + 3).trim() : '';
    const body = hash >= 0 ? line.slice(0, hash) : line;
    const m = body.match(/^(.*?)(?::\s*([0-9]*\.?[0-9]+))?$/);
    const [answer, ...aliases] = m[1].split('|').map((x) => x.trim()).filter(Boolean);
    const out = { answer, aliases, weight: m[2] ? Number(m[2]) : 1 };
    if (info) out.info = info;
    if (isPinned && !pinnedSeen) { out.pinned = true; pinnedSeen = true; }
    return out;
  }).filter((a) => a.answer);
}

// ---------- auth ----------

async function boot() {
  me = await api('GET', '/api/admin/me');
  if (!me.admin) {
    $('loginForm').classList.remove('hidden');
    if (!me.passwordSet) {
      $('loginErr').textContent = 'The admin panel is off. Set ADMIN_PASSWORD on the server and restart it.';
    }
    $('password').focus();
    return;
  }
  $('loginForm').classList.add('hidden');
  $('app').classList.remove('hidden');
  $('logoutBtn').classList.remove('hidden');
  $('noKey').classList.toggle('hidden', me.canGenerate);
  $('genForm').classList.toggle('hidden', !me.canGenerate);
  $('jumpDate').value = me.today;
  $('statsDate').value = me.today;
  await Promise.all([loadQuestions(), loadDives(), loadUnrec()]);
  const tab = location.hash.slice(1);
  if (['schedule', 'bank', 'generate', 'unrec', 'stats'].includes(tab)) selectTab(tab);
}

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('loginErr').textContent = '';
  try {
    await api('POST', '/api/admin/login', { password: $('password').value });
    $('password').value = '';
    boot();
  } catch (err) {
    $('loginErr').textContent = err.message;
  }
});

$('logoutBtn').addEventListener('click', async () => {
  await api('POST', '/api/admin/logout');
  location.reload();
});

// ---------- tabs ----------

function selectTab(name) {
  for (const t of document.querySelectorAll('.tab')) t.setAttribute('aria-selected', String(t.dataset.tab === name));
  for (const v of document.querySelectorAll('.view')) v.classList.toggle('hidden', v.id !== `view-${name}`);
  history.replaceState(null, '', `#${name}`);
  if (name === 'stats') loadStats();
  if (name === 'unrec') loadUnrec();
}
for (const t of document.querySelectorAll('.tab')) t.addEventListener('click', () => selectTab(t.dataset.tab));

// ---------- schedule ----------

async function loadDives() {
  const from = addDays(me.today, -7);
  const to = addDays(me.today, 28);
  const r = await api('GET', `/api/admin/dives?from=${from}&to=${to}`);
  dives = r.dives;
  renderDays(from, to);
}

function renderDays(from, to) {
  const rows = [];
  // Upcoming days first (soonest at top), then past days.
  const upcoming = [];
  const past = [];
  for (let d = from; d <= to; d = addDays(d, 1)) (d >= me.today ? upcoming : past).push(d);
  for (const date of [...upcoming, ...past.reverse()]) {
    const dive = dives.find((x) => x.date === date);
    const state = !dive
      ? '<span class="chip">Open, auto-fills at midnight</span>'
      : dive.auto ? '<span class="chip auto">Auto-picked</span>' : '<span class="chip you">Chosen by you</span>';
    const plays = dive && dive.plays ? `<span class="chip">${dive.plays} player${dive.plays === 1 ? '' : 's'}</span>` : '';
    const qs = dive ? dive.questionIds.map((id) => qById(id)?.prompt || '(deleted)').map(esc).join(' · ') : '';
    const cls = date === me.today ? 'today' : date < me.today ? 'past' : '';
    rows.push(`
      <div class="panel day ${cls}">
        <div class="date"><b>${esc(niceDate(date))}</b><span>${date === me.today ? 'Today' : esc(date)}</span></div>
        <div class="qs-wrap"><div class="state">${state}${plays}</div><div class="qs">${qs || '<i>No prompts picked yet</i>'}</div></div>
        <button class="btn small ${date < me.today ? 'ghost' : ''}" data-edit="${esc(date)}">${date < me.today ? 'View' : 'Edit'}</button>
      </div>`);
  }
  $('days').innerHTML = rows.join('');
}

$('days').addEventListener('click', (e) => {
  const date = e.target.closest('[data-edit]')?.dataset.edit;
  if (date) openEditor(date);
});
$('jumpDate').addEventListener('change', () => { if ($('jumpDate').value) openEditor($('jumpDate').value); });

function openEditor(date) {
  const dive = dives.find((x) => x.date === date);
  editing = { date, ids: dive ? [...dive.questionIds] : [], search: '', plays: dive?.plays || 0 };
  renderEditor();
  $('editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderEditor() {
  if (!editing) { $('editor').innerHTML = ''; return; }
  const { date, ids } = editing;
  const readOnly = date < me.today;
  const slots = Array.from({ length: me.diveLength }, (_, i) => {
    const q = qById(ids[i]);
    if (!q) return `<div class="slot empty"><span class="n">${i + 1}</span><span>Pick a prompt below</span><span></span></div>`;
    return `
      <div class="slot">
        <span class="n">${i + 1}</span>
        <span>${esc(q.prompt)} <small class="muted">· ${esc(q.category)} · ${esc(q.difficulty)}</small></span>
        ${readOnly ? '<span></span>' : `<span class="acts">
          <button class="icon-btn" data-up="${i}" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="icon-btn" data-down="${i}" aria-label="Move down" ${i === ids.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="icon-btn" data-remove="${i}" aria-label="Remove">×</button>
        </span>`}
      </div>`;
  }).join('');
  const term = editing.search.toLowerCase();
  const pickable = questions.filter((q) => !term || q.prompt.toLowerCase().includes(term) || q.category.toLowerCase().includes(term));
  const lastUsed = (id) => {
    const used = dives.filter((d) => d.date !== date && d.questionIds.includes(id)).map((d) => d.date).sort();
    return used.length ? `used ${used[used.length - 1]}` : 'not used recently';
  };
  const picker = readOnly ? '' : `
    <div class="row">
      <label>Find a prompt <input type="search" id="pickSearch" placeholder="Search the bank" value="${esc(editing.search)}"></label>
      <button class="btn ghost small" id="suggestBtn" type="button">Suggest 7</button>
    </div>
    <div class="picker">${pickable.map((q) => `
      <button class="pick" data-pick="${q.id}" ${ids.includes(q.id) || ids.length >= me.diveLength ? 'disabled' : ''}>
        <span>${esc(q.prompt)}<br><small>${esc(q.category)} · ${esc(q.difficulty)} · ${q.answers.length} answers · ${esc(lastUsed(q.id))}</small></span>
        <span class="chip">+ add</span>
      </button>`).join('')}</div>`;
  $('editor').innerHTML = `
    <div class="panel editor">
      <div class="view-head" style="margin:0">
        <div><h3>${esc(niceDate(date))} ${date === me.today ? '(today)' : ''}</h3>
        <p>${readOnly ? 'This dive has passed.' : `${ids.length} of ${me.diveLength} prompts picked. Order matters: put easy ones first.`}
        ${editing.plays ? ` <b>${editing.plays} player(s) already started this dive.</b>` : ''}</p></div>
        <div class="row">
          ${readOnly ? '' : `<button class="btn" id="saveDive" ${ids.length === me.diveLength ? '' : 'disabled'}>Save dive</button>`}
          ${!readOnly && date > me.today && dives.some((d) => d.date === date) ? '<button class="btn danger small" id="clearDive">Clear</button>' : ''}
          <button class="btn ghost small" id="closeEditor">Close</button>
        </div>
      </div>
      <div class="slots">${slots}</div>
      ${picker}
    </div>`;
  const search = $('pickSearch');
  if (search) {
    search.addEventListener('input', () => {
      editing.search = search.value;
      const pos = search.selectionStart;
      renderEditor();
      const again = $('pickSearch');
      again.focus();
      again.setSelectionRange(pos, pos);
    });
  }
}

$('editor').addEventListener('click', async (e) => {
  const t = e.target.closest('button');
  if (!t || !editing) return;
  const ids = editing.ids;
  if (t.id === 'closeEditor') { editing = null; renderEditor(); return; }
  if (t.dataset.pick) { ids.push(Number(t.dataset.pick)); renderEditor(); return; }
  if (t.dataset.remove) { ids.splice(Number(t.dataset.remove), 1); renderEditor(); return; }
  if (t.dataset.up) { const i = Number(t.dataset.up); [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; renderEditor(); return; }
  if (t.dataset.down) { const i = Number(t.dataset.down); [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]]; renderEditor(); return; }
  if (t.id === 'suggestBtn') {
    const r = await api('GET', `/api/admin/dives/${editing.date}/suggest`);
    editing.ids = r.questionIds;
    renderEditor();
    return;
  }
  if (t.id === 'clearDive') {
    if (!confirm('Clear this dive? It will be auto-filled at midnight unless you pick new prompts.')) return;
    await api('DELETE', `/api/admin/dives/${editing.date}`);
    toast('Dive cleared');
    editing = null;
    renderEditor();
    loadDives();
    return;
  }
  if (t.id === 'saveDive') {
    try {
      await api('PUT', `/api/admin/dives/${editing.date}`, { questionIds: ids });
    } catch (err) {
      if (!err.data?.needsForce) return toast(err.message);
      if (!confirm(`${err.message}\n\nSave anyway?`)) return;
      await api('PUT', `/api/admin/dives/${editing.date}`, { questionIds: ids, force: true });
    }
    toast(`Dive for ${niceDate(editing.date)} saved`);
    editing = null;
    renderEditor();
    loadDives();
  }
});

// ---------- question bank ----------

async function loadQuestions() {
  const r = await api('GET', '/api/admin/questions');
  questions = r.questions;
  $('bankCount').textContent = questions.length;
  const cats = [...new Set(questions.map((q) => q.category))].sort();
  const sel = $('bankCat');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All categories</option>' + cats.map((c) => `<option>${esc(c)}</option>`).join('');
  sel.value = cats.includes(cur) ? cur : '';
  renderBank();
  if (editing) renderEditor();
}

function renderBank() {
  const term = $('bankSearch').value.toLowerCase();
  const cat = $('bankCat').value;
  const list = questions.filter((q) => (!cat || q.category === cat)
    && (!term || q.prompt.toLowerCase().includes(term) || q.answers.some((a) => a.answer.toLowerCase().includes(term))));
  $('qlist').innerHTML = list.length ? list.map((q) => `
    <div class="panel qitem">
      <div>
        <b>${esc(q.prompt)}</b>
        <div class="meta">
          <span class="chip">${esc(q.category)}</span><span class="chip">${esc(q.difficulty)}</span>
          <span class="chip">${q.answers.length} answers</span>${q.answers.length < 51 ? '<span class="chip" style="color:var(--t-on2)">needs 51+ for 10 per tier</span>' : ''}
          <span class="chip">${q.uses ? `${q.uses} answers given` : 'never played'}</span>
          ${q.source === 'generated' ? '<span class="chip">by Claude</span>' : ''}
        </div>
      </div>
      <button class="btn small ghost" data-q="${q.id}">Edit</button>
    </div>`).join('') : '<div class="panel empty-state">No questions match.</div>';
}

$('bankSearch').addEventListener('input', renderBank);
$('bankCat').addEventListener('change', renderBank);
$('qlist').addEventListener('click', (e) => {
  const id = e.target.closest('[data-q]')?.dataset.q;
  if (id) openQuestionForm(qById(Number(id)));
});
$('newQBtn').addEventListener('click', () => openQuestionForm(null));

function openQuestionForm(q) {
  $('qForm').innerHTML = `
    <form class="panel form" id="questionForm">
      <h3 style="margin:0">${q ? 'Edit question' : 'New question'}</h3>
      <label>Prompt <input type="text" name="prompt" required maxlength="200" value="${esc(q?.prompt || '')}" placeholder="Name a ..."></label>
      <div class="row">
        <label>Category <input type="text" name="category" maxlength="40" value="${esc(q?.category || '')}" placeholder="Algorithms"></label>
        <label style="flex:0 1 160px">Difficulty <select name="difficulty">
          ${['easy', 'medium', 'hard'].map((d) => `<option ${q?.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}
        </select></label>
      </div>
      <label>Accepted answers <textarea name="answers" required placeholder="Quicksort|quick sort:40&#10;Merge sort:30&#10;Bogosort:2">${esc(q ? answersToText(q.answers) : '')}</textarea></label>
      <p class="hint">One answer per line: <span class="mono">Answer|alias|alias:weight # explanation</span>. The explanation is optional and shown to players in the answer list. Start one line with <span class="mono">* </span> to make it the question's only O(1) answer. Aliases are other spellings that count as the same answer. Weight guesses how often players say it (100 = everyone, 1 = experts only); it sets the scores until enough people have played.${q?.uses ? ' This question has been played, so keep existing lines in place and add new answers at the end.' : ''}</p>
      <div class="row">
        <button class="btn" type="submit">${q ? 'Save changes' : 'Add to bank'}</button>
        <button class="btn ghost" type="button" id="cancelQ">Cancel</button>
        ${q ? '<button class="btn danger small" type="button" id="deleteQ" style="margin-left:auto">Delete</button>' : ''}
      </div>
    </form>`;
  $('qForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const form = $('questionForm');
  $('cancelQ').addEventListener('click', () => { $('qForm').innerHTML = ''; });
  $('deleteQ')?.addEventListener('click', async () => {
    if (!confirm('Delete this question?')) return;
    try {
      await api('DELETE', `/api/admin/questions/${q.id}`);
      $('qForm').innerHTML = '';
      toast('Question deleted');
      loadQuestions();
    } catch (err) { toast(err.message); }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      prompt: form.prompt.value,
      category: form.category.value,
      difficulty: form.difficulty.value,
      answers: textToAnswers(form.answers.value),
      source: 'manual',
    };
    try {
      if (q) await api('PUT', `/api/admin/questions/${q.id}`, body);
      else await api('POST', '/api/admin/questions', body);
      $('qForm').innerHTML = '';
      toast(q ? 'Question saved' : 'Question added');
      loadQuestions();
    } catch (err) { toast(err.message); }
  });
}

// ---------- add questions via a Claude chat ----------

$('copyPrompt').addEventListener('click', async () => {
  const r = await api('POST', '/api/admin/chat-prompt', {
    topic: $('chatTopic').value, difficulty: $('chatDiff').value, count: Number($('chatCount').value) || 5,
  });
  try {
    await navigator.clipboard.writeText(r.text);
    toast('Prompt copied. Paste it into a Claude chat');
  } catch {
    const out = $('promptOut');
    out.value = r.text;
    out.classList.remove('hidden');
    out.select();
    toast('Select the prompt below and copy it');
  }
});

$('readReply').addEventListener('click', async () => {
  try {
    const r = await api('POST', '/api/admin/import', { text: $('chatReply').value });
    generated = r.questions.map((q) => ({ ...q, keep: true }));
    renderGenerated();
    toast(`${generated.length} questions ready for review${r.skipped.length ? `, ${r.skipped.length} skipped` : ''}`);
    $('genResults').scrollIntoView({ behavior: 'smooth' });
  } catch (err) { toast(err.message); }
});

// ---------- generate (with an API key) ----------

$('genForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('genBtn');
  btn.disabled = true;
  $('genStatus').innerHTML = '<span class="spinner"></span> Claude is writing questions, this takes up to a minute…';
  try {
    const r = await api('POST', '/api/admin/generate', {
      topic: $('genTopic').value,
      difficulty: $('genDiff').value,
      count: Number($('genCount').value) || 5,
    });
    generated = r.questions.map((q) => ({ ...q, keep: true }));
    $('genStatus').textContent = `${generated.length} questions ready for review.`;
    renderGenerated();
  } catch (err) {
    $('genStatus').textContent = '';
    toast(err.message);
  } finally {
    btn.disabled = false;
  }
});

function renderGenerated() {
  $('genResults').innerHTML = generated.map((q, i) => `
    <div class="panel gen">
      <div class="gen-top">
        <input type="checkbox" data-keep="${i}" ${q.keep ? 'checked' : ''} aria-label="Keep this question">
        <div style="display:grid;gap:8px">
          <input type="text" data-prompt="${i}" value="${esc(q.prompt)}" aria-label="Prompt">
          <div class="row" style="gap:6px"><span class="chip">${esc(q.category)}</span><span class="chip">${esc(q.difficulty)}</span><span class="chip">${q.answers.length} answers</span></div>
          <div class="answers-preview">${[...q.answers].sort((a, b) => b.weight - a.weight).map((a) => `<span class="chip" title="weight ${esc(a.weight)}">${esc(a.answer)}</span>`).join('')}</div>
          <details><summary class="muted" style="cursor:pointer">Edit answers</summary>
            <textarea data-answers="${i}" style="margin-top:8px">${esc(answersToText(q.answers))}</textarea>
          </details>
        </div>
      </div>
    </div>`).join('');
  $('genSaveRow').classList.toggle('hidden', !generated.length);
}

$('genResults').addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.keep) generated[t.dataset.keep].keep = t.checked;
  if (t.dataset.prompt) generated[t.dataset.prompt].prompt = t.value;
  if (t.dataset.answers) generated[t.dataset.answers].answers = textToAnswers(t.value);
});

$('genSave').addEventListener('click', async () => {
  const keep = generated.filter((q) => q.keep).map((q) => ({ ...q, source: 'generated' }));
  if (!keep.length) return toast('Select at least one question');
  try {
    await api('POST', '/api/admin/questions', { questions: keep });
    toast(`${keep.length} question${keep.length === 1 ? '' : 's'} added to the bank`);
    generated = [];
    renderGenerated();
    $('genStatus').textContent = '';
    $('chatReply').value = '';
    loadQuestions();
  } catch (err) { toast(err.message); }
});

// ---------- unrecognized ----------

let unrec = [];
async function loadUnrec() {
  const r = await api('GET', '/api/admin/unrecognized');
  unrec = r.items;
  $('unrecCount').textContent = unrec.length || '';
  $('unrecList').innerHTML = unrec.length ? unrec.map((u, i) => {
    const q = qById(u.question_id);
    const opts = q ? q.answers.map((a, j) => `<option value="${j}">alias of ${esc(a.answer)}</option>`).join('') : '';
    return `
      <div class="panel unrec">
        <div><div class="what">${esc(u.raw)}</div><div class="q">${esc(u.prompt)} · typed ${u.n}×</div></div>
        <div class="acts">
          <select data-alias="${i}" aria-label="Accept as"><option value="">as a new answer</option>${opts}</select>
          <button class="btn small" data-accept="${i}">Accept</button>
          <button class="btn small ghost" data-dismiss="${i}">Wrong</button>
        </div>
      </div>`;
  }).join('') : '<div class="panel empty-state">Nothing to review. Answers players type that aren\'t accepted show up here.</div>';
}

$('unrecList').addEventListener('click', async (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  try {
    if (t.dataset.accept) {
      const u = unrec[t.dataset.accept];
      const aliasOf = document.querySelector(`[data-alias="${t.dataset.accept}"]`).value;
      const r = await api('POST', '/api/admin/unrecognized/accept', { questionId: u.question_id, norm: u.norm, answer: u.raw, aliasOf });
      toast(`Accepted, ${r.updated} answer${r.updated === 1 ? '' : 's'} rescored`);
      await loadQuestions();
    } else if (t.dataset.dismiss) {
      const u = unrec[t.dataset.dismiss];
      await api('POST', '/api/admin/unrecognized/dismiss', { questionId: u.question_id, norm: u.norm });
    }
    loadUnrec();
  } catch (err) { toast(err.message); }
});

// ---------- stats ----------

async function loadStats() {
  const date = $('statsDate').value || me.today;
  const r = await api('GET', `/api/admin/stats/${date}`);
  if (!r.questions.length) {
    $('stats').innerHTML = '<div class="panel empty-state">No dive on this date yet.</div>';
    return;
  }
  $('stats').innerHTML = `
    <div class="kpis">
      <div class="panel kpi"><b>${r.players}</b><span>finished the dive</span></div>
      <div class="panel kpi"><b>${r.average}</b><span>average score</span></div>
      <div class="panel kpi"><b>${r.best}</b><span>best score</span></div>
    </div>
    ${r.questions.map((q) => {
      const max = Math.max(1, ...q.top.map((t) => t.count));
      return `<div class="panel sq"><h4>${esc(q.prompt)}</h4>${q.top.length ? q.top.map((t) => `
        <div class="hbar t-${esc(t.tier)}"><span class="b" style="--w:${(t.count / max) * 100}%">${esc(t.answer)}</span><span class="n">${t.count}</span></div>`).join('') : '<span class="muted">No answers yet</span>'}</div>`;
    }).join('')}`;
}
$('statsDate').addEventListener('change', loadStats);

boot().catch((err) => toast(err.message));
}
