import * as D from './drive.js';
import * as L from './logic.js';
import { t, lang, setLang } from './text.js';

const $ = (id) => document.getElementById(id);
const ICONS = { check: 'M5 12l5 5 9-10', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.200 9.400l6.100-.8z', plus: 'M12 5v14M5 12h14', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', close: 'M6 6l12 12M18 6L6 18', box: 'M4 8h16v12H4zM3 4h18v4H3zM10 12h4', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', note: 'M5 4h14v16H5zM9 9h6M9 13h6', list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1' };
function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[n]); s.append(p); return s; }
/** An element; text goes in as text, never as HTML. */
function h(tag, o = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(o)) if (k.startsWith('on')) e[k] = v; else if (k === 'tint') { if (v) e.style.setProperty('--tint', v); } else if (k in e && k !== 'list') e[k] = v; else if (v != null && v !== false) e.setAttribute(k, v);
  e.append(...kids.flat().filter((x) => x != null && x !== false)); return e;
}
const iconBtn = (n, label, onclick, cls = '') => h('button', { className: 'icon-btn ' + cls, type: 'button', title: label, ariaLabel: label, onclick }, icon(n));

let file = null, edits = [], sent = 0, s = null; // the phone's file, the changes made here, the last one saved, both together
let view = Number(new URLSearchParams(location.hash.slice(1)).get('t')) || L.TODAY, notes = new URLSearchParams(location.hash.slice(1)).get('n') || '', q = '';
let state = 'loading', unlocked = false, tries = 0, waitTill = 0, doneOpen = false;
const today = () => L.iso(new Date());

// ---- Changes and saving ----

function change(k, id, base, item) {
  edits = L.change(edits, Math.max(sent, saving), file.seen, k, id, base, item); s = L.apply(file, edits); draw(); later(1000);
}
const editTask = (id, f) => { const b = s.tasks.find((x) => x.id === id); if (b) change('task', id, b, f(structuredClone(b))); };
const editNote = (id, f) => { const b = s.notes.find((x) => x.id === id); if (b) change('note', id, b, f(structuredClone(b))); };
let timer = 0, saving = 0, busy = false, failed = false;
const dirty = () => failed || edits.some((e) => e.n > sent);

function later(ms) { clearTimeout(timer); timer = setTimeout(save, ms); show(); }
async function save() {
  if (busy || state === 'expired' || !dirty()) return;
  busy = true;
  try {
    const remote = await D.readEdits();
    // From here on what is being sent stays as it is; new typing becomes a change of its own.
    const { file: out, moved } = L.join(remote, edits, sent, file.seen);
    edits = edits.map((e) => (moved.has(e.n) && e.n > sent ? { ...e, n: moved.get(e.n) } : e)); saving = out.last;
    // Counted as sent before the answer: a write that seems to fail may still have reached the phone.
    edits = [...out.edits, ...edits.filter((e) => e.n > out.last)]; sent = out.last; failed = true;
    await D.writeEdits(out); failed = false;
    if (state === 'offline') state = 'ok';
  } catch (e) { fail(e); } finally { busy = false; saving = 0; }
  s = L.apply(file, edits); draw();
  if (dirty() && state !== 'expired') later(state === 'offline' ? 10_000 : 300);
}
function fail(e) { state = e.status === 401 ? 'expired' : 'offline'; }

async function update(always) {
  if (busy || !file || state === 'expired') return;
  try {
    const f = await D.phoneFile(always); if (state === 'offline') state = 'ok';
    if (f) { file = f; edits = edits.filter((e) => e.n > file.seen); s = L.apply(file, edits); }
  } catch (e) { fail(e); }
  draw(); if (dirty()) later(300);
}
setInterval(() => { if (!document.hidden) update(); }, 60_000);
let left = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { left = Date.now(); return; }
  // As on the phone: locked notes close again after a minute away.
  if (Date.now() - left > 60_000 && unlocked) { unlocked = false; if ($('dlg').dataset.locked) $('dlg').close(); }
  update();
});
addEventListener('beforeunload', (e) => { if (dirty()) e.preventDefault(); });

// ---- Top bar and first screens ----

function show() {
  const bar = $('bar'), kids = [h('img', { src: '../icon.svg', alt: '' }), h('h1', {}, t('title'))];
  if (file) {
    const bad = state === 'offline' || state === 'expired';
    kids.push(h('span', { id: 'state', role: 'status', className: bad ? 'bad' : '' }, state === 'expired' ? t('expired') : state === 'offline' ? t('offline') : dirty() ? t('saving') : edits.some((e) => e.n > file.seen) ? t('waiting') : t('synced')));
    if (state === 'expired') kids.push(h('button', { className: 'fill', type: 'button', onclick: again }, t('again')));
    kids.push(h('button', { className: 'text', type: 'button', onclick: () => { D.signOut(); location.reload(); }, disabled: dirty() && state !== 'expired' }, t('signout')));
  }
  bar.replaceChildren(...kids);
}
async function again() { try { await D.signIn(true); state = 'ok'; if (dirty()) await save(); update(true); } catch { /* still signed out: the button stays */ } show(); }
function gate(text, button, onclick, extra) {
  $('main').replaceChildren(h('div', { className: 'gate' }, h('img', { src: '../icon.svg', alt: '' }), h('p', { role: 'status' }, text), extra && h('p', { className: 'muted small' }, extra), button && h('button', { className: 'fill', type: 'button', onclick }, button)));
}
async function enter() {
  try { await D.signIn(); } catch { return gate(t('notin'), t('signin'), enter); }
  load();
}
async function load() {
  $('main').replaceChildren(h('div', { className: 'two', ariaBusy: 'true', ariaLabel: t('loading') }, h('div', { className: 'wait' }), h('div', { className: 'wait' })));
  try {
    const f = await D.phoneFile(true); if (!f) return gate(t('nofile'), t('retry'), load);
    const e = await D.readEdits(); file = f; setLang(f.lang); edits = (e?.edits || []).filter((x) => x.n > f.seen); sent = Math.max(f.seen, e?.last || 0);
    s = L.apply(file, edits); state = 'ok'; if (view > 0 && !s.lists.some((l) => l.id === view)) view = L.TODAY; shell(); draw();
  } catch (e) { gate(t('loadbad'), e.status === 401 ? t('signin') : t('retry'), e.status === 401 ? enter : load); }
}

// ---- The two sides ----

const listName = (l) => l.n || t('mine');
const viewName = (v) => (v === L.STARRED ? t('starred') : v === L.TODAY ? t('today') : v === L.RECENT ? t('recent') : listName(s.lists.find((l) => l.id === v)));
const keep = () => history.replaceState(null, '', '#' + new URLSearchParams({ t: view, n: notes }));

function shell() {
  const box = h('input', { type: 'text', maxLength: 200, placeholder: t('add'), ariaLabel: t('add') });
  const add = (e) => {
    e.preventDefault(); const n = box.value.trim(); if (!n) return;
    const id = L.newId(s); let x = { id, l: L.target(s, view), n }; if (view === L.STARRED) x.s = true; if (view === L.TODAY) x.d = today();
    box.value = ''; change('task', id, null, x);
  };
  const find = h('input', { type: 'search', placeholder: t('search'), ariaLabel: t('search'), oninput: () => { q = find.value; draw(); } });
  const neu = (x) => { const id = L.newId(s); note({ id, at: id, ...(notes.startsWith('#') ? { tags: [notes.slice(1)] } : {}), ...x }, true); };
  $('main').replaceChildren(h('div', { className: 'two' },
    h('section', { className: 'panel', ariaLabel: t('tasks') },
      h('div', { className: 'tools' }, h('h2', {}, t('tasks')), h('select', { id: 'lists', ariaLabel: t('list'), onchange: (e) => { view = Number(e.target.value); keep(); draw(); } }), iconBtn('plus', t('newlist'), newList)),
      h('form', { className: 'tools', onsubmit: add }, box, h('button', { className: 'fill' }, t('addbtn'))), h('div', { id: 'tasks', className: 'panel' })),
    h('section', { className: 'panel', ariaLabel: t('notes') },
      h('div', { className: 'tools' }, h('h2', {}, t('notes')), h('button', { className: 'fill', type: 'button', onclick: () => neu({}) }, t('newnote')), iconBtn('list', t('checklist'), () => neu({ l: [] }), 'tonal')),
      h('div', { className: 'tools' }, find, h('select', { id: 'views', ariaLabel: t('labels'), onchange: (e) => { notes = e.target.value; keep(); draw(); } })), h('div', { id: 'notes' }))));
}

let tickTimer = 0;
function draw() {
  show(); if (!$('tasks')) return;
  const now = Date.now(), day = today(), options = (sel, l, cur) => sel.replaceChildren(...l.map(([v, n]) => h('option', { value: v, selected: v === cur }, n)));
  options($('lists'), [L.STARRED, L.TODAY, L.RECENT, ...s.lists.map((l) => l.id)].map((v) => { const n = L.open(s, v, now, day).filter((x) => !x.ok).length; return [v, viewName(v) + (n ? ` (${n})` : '')]; }), view);
  options($('views'), [['', t('all')], ...s.labels.map((l) => ['#' + l, l]), ['archive', t('archive')], ['bin', t('bin')]], notes);
  // Drawn again under the same focus, so the keyboard keeps its place.
  const at = document.activeElement?.dataset?.key;
  const l = L.open(s, view, now, day), done = L.completed(s, view, now);
  const rows = (x) => h('li', {}, row(x, day), s.tasks.filter((y) => y.p === x.id && (!y.ok || x.ok || y.ok > now - L.TICK_MS)).map((y) => row(y, day)));
  const own = (x, l) => x.filter((y) => (s.lists.find((z) => z.id === y.l) || s.lists[0]) === l), byList = (x) => s.lists.map((l) => [l, own(x, l)]).filter(([, y]) => y.length); // starred, today and recent mix every list
  $('tasks').replaceChildren(l.length ? h('ul', { className: 'rows' }, l.map(rows)) : h('p', { className: 'empty' }, t('notasks')),
    ...(done.length ? [h('details', { open: doneOpen, ontoggle: (e) => { doneOpen = e.target.open; } }, h('summary', {}, `${t('done')} (${done.length})`), byList(done.slice(0, 200)).flatMap(([l, x]) => [view < 0 && h('h3', { className: 'small muted' }, `${listName(l)} (${own(done, l).length})`), h('ul', { className: 'rows' }, x.map((y) => h('li', {}, row(y, day, true))))]))] : []));
  const b = L.board(s, notes, q);
  $('notes').replaceChildren(b.length ? h('div', { className: 'board' }, b.map(card)) : h('p', { className: 'empty' }, t('nonotes')));
  if (at) document.querySelector(`[data-key="${at}"]`)?.focus();
  clearTimeout(tickTimer); const next = Math.min(...s.tasks.filter((x) => x.ok > now - L.TICK_MS).map((x) => x.ok)); if (next < Infinity) tickTimer = setTimeout(draw, next + L.TICK_MS - now + 50);
}

function dayText(x, day) {
  if (!x.d) return ''; const near = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return L.iso(d); };
  const n = x.d === day ? t('today') : x.d === near(1) ? t('tomorrow') : x.d === near(-1) ? t('yesterday') : new Date(x.d + 'T12:00').toLocaleDateString(lang === 'pt' ? 'pt-PT' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: x.d.slice(0, 4) === day.slice(0, 4) ? undefined : 'numeric' });
  return n + (x.m != null ? ' ' + clock(x.m) : '');
}
const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const tick = (id) => editTask(id, (x) => L.put(x, 'ok', x.ok ? null : Date.now()));

function row(x, day, grouped) {
  const late = !x.ok && x.d && x.d < day, when = dayText(x, day), key = (k) => ({ 'data-key': k + x.id });
  return h('div', { className: `task${x.p ? ' sub' : ''}${x.ok ? ' done' : ''}` },
    h('button', { className: 'icon-btn', type: 'button', ariaLabel: `${t(x.ok ? 'untick' : 'tick')}: ${x.n}`, title: t(x.ok ? 'untick' : 'tick'), onclick: () => tick(x.id), ...key('t') }, h('span', { className: 'circle' }, x.ok ? icon('check') : null)),
    h('button', { className: 'open', type: 'button', onclick: () => task(x.id), ...key('o') }, h('span', { className: 'name' }, x.n), x.t && h('span', { className: 'muted small clip' }, x.t),
      (when || (view < 0 && !grouped)) && h('span', { className: 'meta' }, when && h('span', { className: late ? 'late' : '' }, when), view < 0 && !grouped && !x.p && h('span', {}, listName(s.lists.find((l) => l.id === x.l) || s.lists[0])))),
    !x.p && h('button', { className: 'icon-btn star' + (x.s ? ' on' : ''), type: 'button', ariaLabel: `${t('star')}: ${x.n}`, title: t('star'), ariaPressed: String(!!x.s), onclick: () => editTask(x.id, (y) => L.put(y, 's', !y.s)), ...key('s') }, icon('star')));
}

/** The phone's own tint: a third of the colour over the card. */
const hue = (c) => (!c ? null : c > 0 ? `var(--n${c})` : '#' + (c >>> 0).toString(16).slice(2));
const tint = (c) => c && `color-mix(in srgb, var(--card), ${hue(c)} 30%)`;
const shut = (n) => n.k && !unlocked;
function card(n) {
  const body = shut(n) ? null : n.l ? [...n.l].filter((x) => x[0]).sort((a, b) => a[1] - b[1]).map((x) => (x[1] ? '☑ ' : '☐ ') + x[0]).join('\n') : n.t;
  return h('button', { className: 'note', type: 'button', tint: tint(n.c), onclick: () => openNote(n.id), 'data-key': 'n' + n.id },
    !shut(n) && n.ph?.length ? picture(n.ph[0]) : null,
    (n.n || n.p || n.k) && h('span', { className: 'top' }, h('b', {}, n.n || (n.k ? t('locked') : '')), n.k && icon('lock'), n.p && icon('pin')),
    body && h('span', { className: 'body' }, body), !shut(n) && n.tags?.length ? h('span', { className: 'meta' }, n.tags.map((x) => h('span', { className: 'tag' }, x))) : null);
}
function picture(name) { const i = h('img', { alt: '' }); D.photo(name).then((u) => { i.src = u; }, () => i.remove()); return i; }

// ---- Dialogs ----

let onShut = null;
function dialog(content, o = {}) { const d = $('dlg'); if (d.open) d.close(); d.dataset.locked = o.locked ? '1' : ''; d.replaceChildren(h('div', { className: 'sheet', tint: o.tint, role: 'document' }, content)); d.showModal(); onShut = o.onShut || null; }
$('dlg').addEventListener('close', () => { const f = onShut; onShut = null; f?.(); });
// A press on the dark part closes it (not one that began inside, such as selecting text).
$('dlg').addEventListener('mousedown', (e) => { if (e.target === $('dlg')) $('dlg').close(); });
const shutDlg = () => $('dlg').close();
const field = (label, input) => h('label', { className: 'field' }, label, input);

function newList() {
  const i = h('input', { type: 'text', maxLength: 40, required: true });
  dialog(h('form', { className: 'stack', onsubmit: (e) => { e.preventDefault(); const n = i.value.trim(); if (!n) return; const id = L.newId(s); shutDlg(); view = id; keep(); change('list', id, null, { id, n }); } },
    h('h2', {}, t('newlist')), field(t('listname'), i), h('div', { className: 'row end' }, h('button', { className: 'text', type: 'button', onclick: shutDlg }, t('cancel')), h('button', { className: 'fill' }, t('save'))))); i.focus();
}

function task(id) {
  const x = s.tasks.find((y) => y.id === id); if (!x) return;
  const set = (k) => (e) => { const v = e.target.value; if (k === 'n' && !v.trim()) return; editTask(id, (y) => L.put(y, k, k === 'n' ? v.trim() : v)); };
  const name = h('input', { type: 'text', className: 'title', maxLength: 200, value: x.n, oninput: set('n') });
  const time = h('input', { type: 'time', value: x.m != null ? clock(x.m) : '', onchange: () => { const m = time.value ? Number(time.value.slice(0, 2)) * 60 + Number(time.value.slice(3)) : null; if (m != null && !date.value) date.value = today(); editTask(id, (y) => L.put(L.put(y, 'm', m), 'd', date.value)); } });
  const date = h('input', { type: 'date', value: x.d || '', onchange: () => { if (!date.value) time.value = ''; editTask(id, (y) => { L.put(y, 'd', date.value); if (!date.value) { delete y.m; delete y.r; } return y; }); } });
  const subs = h('div', { className: 'stack' }), fresh = h('input', { type: 'text', maxLength: 200, placeholder: t('addsub'), ariaLabel: t('addsub') });
  const drawSubs = () => subs.replaceChildren(...s.tasks.filter((y) => y.p === id).map((y) => h('div', { className: 'itm' },
    h('input', { type: 'checkbox', checked: !!y.ok, ariaLabel: y.n, onchange: () => { tick(y.id); drawSubs(); } }), h('input', { type: 'text', maxLength: 200, value: y.n, ariaLabel: t('subs'), oninput: (e) => { const v = e.target.value.trim(); if (v) editTask(y.id, (z) => L.put(z, 'n', v)); } }),
    iconBtn('close', t('del'), () => { change('task', y.id, s.tasks.find((z) => z.id === y.id), null); drawSubs(); }))));
  drawSubs();
  dialog([h('div', { className: 'row' }, h('h2', { className: 'grow' }, t('name')), iconBtn('close', t('close'), shutDlg)), field(t('name'), name),
    field(t('details'), h('textarea', { maxLength: 4000, value: x.t || '', oninput: set('t') })), h('div', { className: 'pair' }, field(t('date'), date), field(t('time'), time)), x.r && h('p', { className: 'muted small' }, t('repeats')),
    !x.p && s.lists.length > 1 && field(t('list'), h('select', { onchange: (e) => editTask(id, (y) => L.put(y, 'l', Number(e.target.value))) }, s.lists.map((l) => h('option', { value: l.id, selected: l.id === x.l }, listName(l))))),
    !x.p && h('h3', {}, t('subs')), !x.p && subs, !x.p && !x.ok && h('form', { className: 'tools', onsubmit: (e) => { e.preventDefault(); const n = fresh.value.trim(); if (!n) return; const nid = L.newId(s); fresh.value = ''; change('task', nid, null, { id: nid, l: s.tasks.find((y) => y.id === id).l, n, p: id }); drawSubs(); } }, fresh, h('button', { className: 'tonal' }, t('addbtn'))),
    h('div', { className: 'row end wrap' }, h('button', { className: 'text danger', type: 'button', onclick: () => sure(id) }, t('del')), h('button', { className: 'fill', type: 'button', onclick: () => { shutDlg(); tick(id); } }, t(x.ok ? 'reopen' : 'finish')))]);
  name.focus(); name.setSelectionRange(name.value.length, name.value.length);
}
function sure(id) { dialog([h('h2', {}, t('delq')), h('p', {}, s.tasks.find((x) => x.id === id).n), h('div', { className: 'row end' }, h('button', { className: 'text', type: 'button', onclick: () => task(id) }, t('cancel')), h('button', { className: 'fill', type: 'button', onclick: () => { shutDlg(); change('task', id, s.tasks.find((x) => x.id === id), null); } }, t('del')))]); }

function openNote(id) {
  const n = s.notes.find((x) => x.id === id); if (!n) return;
  if (!shut(n)) return note(n);
  if (!file.pin) return dialog([h('h2', {}, n.n || t('locked')), h('p', {}, t('nopin')), h('div', { className: 'row end' }, h('button', { className: 'fill', type: 'button', onclick: shutDlg }, t('close')))]);
  const i = h('input', { type: 'password', inputMode: 'numeric', autocomplete: 'off', maxLength: 8, required: true }), msg = h('p', { className: 'danger', role: 'alert' });
  dialog(h('form', { className: 'stack', onsubmit: async (e) => {
    e.preventDefault(); if (Date.now() < waitTill) { msg.textContent = t('pinwait'); return; }
    if (await L.pinOk(i.value, file.pin)) { tries = 0; unlocked = true; draw(); note(s.notes.find((x) => x.id === id)); return; }
    if (++tries >= 5) { tries = 0; waitTill = Date.now() + 60_000; } msg.textContent = t('pinbad'); i.value = ''; i.focus();
  } }, h('h2', {}, n.n || t('locked')), field(t('pinask'), i), msg, h('div', { className: 'row end' }, h('button', { className: 'text', type: 'button', onclick: shutDlg }, t('cancel')), h('button', { className: 'fill' }, t('openit'))))); i.focus();
}

function note(n, fresh) {
  const id = n.id;
  // A new one is kept only once something is written in it.
  const edit = (f) => { if (s.notes.some((x) => x.id === id)) return editNote(id, f); n = f(structuredClone(n)); if (!L.emptyNote(n)) change('note', id, null, n); };
  const again = () => note(s.notes.find((x) => x.id === id) || n, fresh);
  const title = h('input', { type: 'text', className: 'title', maxLength: 200, value: n.n || '', placeholder: t('ntitle'), ariaLabel: t('ntitle'), oninput: () => edit((x) => L.put(x, 'n', title.value.trim())) });
  let body, first = title;
  if (n.l) {
    let lines = n.l.map((x) => [...x]); body = h('div', { className: 'stack' });
    const keepLines = () => edit((x) => L.put(x, 'l', lines.filter((y) => y[0].trim())));
    const drawLines = (focus) => {
      body.replaceChildren(...lines.map((x, i) => { const inp = h('input', { type: 'text', maxLength: 500, value: x[0], ariaLabel: t('item'), oninput: () => { x[0] = inp.value; keepLines(); }, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); lines.splice(i + 1, 0, ['', false]); drawLines(i + 1); } } });
        if (x[1]) inp.classList.add('struck');
        return h('div', { className: 'itm' }, h('input', { type: 'checkbox', checked: x[1], ariaLabel: x[0], onchange: () => { x[1] = !x[1]; keepLines(); drawLines(); } }), inp, iconBtn('close', t('del'), () => { lines.splice(i, 1); keepLines(); drawLines(); })); }),
        h('button', { className: 'text', type: 'button', onclick: () => { lines.push(['', false]); drawLines(lines.length - 1); } }, icon('plus'), t('additem')));
      if (focus != null) body.children[focus].querySelector('input[type=text]').focus();
    };
    if (!lines.length) lines.push(['', false]); drawLines();
  } else { body = h('textarea', { maxLength: 20_000, value: n.t || '', placeholder: t('ntext'), ariaLabel: t('ntext'), oninput: () => edit((x) => L.put(x, 't', body.value)) }); first = fresh ? body : title; }
  const act = (ic, label, f, stay) => iconBtn(ic, label, () => { edit(f); if (stay) again(); else shutDlg(); });
  dialog([h('div', { className: 'row' }, h('span', { className: 'grow' }), act('pin', t(n.p ? 'unpin' : 'pin'), (x) => { L.put(x, 'p', !x.p); delete x.a; return x; }, true), !n.x && act('box', t(n.a ? 'unarchive' : 'toarchive'), (x) => L.put(x, 'a', !x.a)),
    !n.x && act('trash', t('tobin'), (x) => { delete x.p; return L.put(x, 'x', Date.now()); }), iconBtn('close', t('close'), shutDlg)),
    n.x && h('div', { className: 'row' }, h('p', { className: 'grow muted' }, t('binned')), h('button', { className: 'fill', type: 'button', onclick: () => { edit((x) => L.put(x, 'x', null)); shutDlg(); } }, t('restore'))),
    title, body, n.ph?.length ? h('div', { className: 'shots' }, n.ph.map(picture)) : null,
    h('div', { className: 'dots', role: 'group', ariaLabel: t('colour') }, t('colours').split(',').map((name, c) => { const b = h('button', { className: 'dot' + ((n.c || 0) === c ? ' on' : ''), type: 'button', title: name, ariaLabel: name, ariaPressed: String((n.c || 0) === c), onclick: () => { edit((x) => L.put(x, 'c', c || null)); again(); } }, h('i')); if (c) b.style.setProperty('--dot', hue(c)); return b; })),
    s.labels.length ? h('div', { className: 'chips', role: 'group', ariaLabel: t('labels') }, s.labels.map((l) => h('label', { className: 'chk' }, h('input', { type: 'checkbox', checked: (n.tags || []).includes(l), onchange: (e) => edit((x) => L.put(x, 'tags', e.target.checked ? [...(x.tags || []), l] : (x.tags || []).filter((y) => y !== l))) }), l))) : null],
  { tint: tint(n.c), locked: n.k });
  first.focus();
}

setLang(lang); show(); gate(t('loading'));
D.ready().then(() => gate(t('intro'), t('signin'), enter, t('private')), () => gate(t('blocked'), t('retry'), () => location.reload()));
