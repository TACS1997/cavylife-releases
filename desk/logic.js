// Tasks and notes as the phone wrote them, plus the changes made here that it has not taken in yet. No screen, no network.
// The same rules as Pc.kt and Tasks.kt in the Android app.
export const STARRED = -1, TODAY = -2, RECENT = -3, TICK_MS = 5000;
const copy = (x) => x == null ? null : JSON.parse(JSON.stringify(x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Sets [k] on [o], or takes it out when it is empty: the phone leaves empty fields out too. */
export function put(o, k, v) { if (v === '' || v == null || v === false || (Array.isArray(v) && !v.length && k !== 'l')) delete o[k]; else o[k] = v; return o; }

/** [file] with [edits] on top: { lists, tasks, notes, labels }. */
export function apply(file, edits) {
  const s = { lists: copy(file.tasks.lists), tasks: copy(file.tasks.items), notes: copy(file.notes.items), labels: file.notes.labels || [] };
  for (const e of edits) {
    if (e.n <= file.seen) continue;
    if (e.k === 'list') { if (!s.lists.some((l) => l.id === e.id)) s.lists.push(copy(e.item)); continue; }
    const key = e.k === 'task' ? 'tasks' : 'notes', cur = s[key].find((x) => x.id === e.id);
    if (!e.item) { s[key] = s[key].filter((x) => x.id !== e.id && x.p !== e.id); continue; }
    if (!cur) { const x = copy(e.item); if (e.k === 'task' && !x.p) s.tasks.unshift(x); else s[key].push(x); continue; }
    for (const k of new Set([...Object.keys(e.base || {}), ...Object.keys(e.item)])) if (!same(e.base?.[k], e.item[k])) { if (k in e.item) cur[k] = copy(e.item[k]); else delete cur[k]; }
    if (e.k === 'task') {
      cur.c = e.n;
      for (const x of s.tasks) if (x.p === e.id) {
        x.l = cur.l;
        if (cur.ok && !e.base?.ok && !x.ok) x.ok = cur.ok;
        else if (!cur.ok && e.base?.ok && x.ok === e.base.ok) delete x.ok;
      }
      if (!cur.ok && e.base?.ok && cur.p) { const up = s.tasks.find((x) => x.id === cur.p); if (up) delete up.ok; }
    }
  }
  return s;
}

/** Notes one change in [edits]; [sent] = the last one already on its way, which must stay as it is. */
export function change(edits, sent, seen, k, id, base, item, now = Date.now()) {
  if (same(base, item)) return edits;
  const last = edits.findLast((e) => e.k === k && e.id === id);
  // Typing makes one change, not one per letter.
  if (last && last.n > sent && last.item && item) return edits.map((e) => (e === last ? { ...last, item: copy(item) } : e));
  const n = Math.max(now, seen + 1, sent + 1, ...edits.map((e) => e.n + 1));
  return [...edits, { n, k, id, base: copy(base), item: copy(item) }];
}

/**
 * What to write: the changes on Drive (another browser may have added some) and the ones only here, numbered after them.
 * The phone takes changes in by number and never goes back, so a number must never be below one it may have seen.
 */
export function join(remote, edits, sent, seen) {
  let last = Math.max(seen, remote?.last || 0);
  const there = (remote?.edits || []).filter((e) => e.n > seen), known = new Set(there.map((e) => e.n));
  const old = edits.filter((e) => e.n <= sent && e.n > seen && !known.has(e.n));
  const all = [...there, ...old].sort((a, b) => a.n - b.n);
  for (const e of all) last = Math.max(last, e.n);
  const moved = new Map();
  for (const e of edits.filter((x) => x.n > sent)) { const n = Math.max(e.n, last + 1); moved.set(e.n, n); all.push({ ...e, n }); last = n; }
  return { file: { v: 1, last, edits: all }, moved };
}

export const newId = (s, now = Date.now()) => Math.max(now, ...s.tasks.map((t) => t.id + 1), ...s.notes.map((n) => n.id + 1), ...s.lists.map((l) => l.id + 1));
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The tasks of a list or view, not the subtasks; one just ticked stays for a moment. */
export function open(s, view, now, today) {
  const l = s.tasks.filter((t) => !t.p && (!t.ok || t.ok > now - TICK_MS));
  if (view === STARRED) return l.filter((t) => t.s);
  if (view === TODAY) return l.filter((t) => t.d && t.d <= today).sort((a, b) => a.d.localeCompare(b.d) || (a.m ?? -1) - (b.m ?? -1));
  if (view === RECENT) { const at = {}; for (const t of s.tasks) at[t.p ?? t.id] = Math.max(at[t.p ?? t.id] || 0, t.id, t.c || 0); return l.sort((a, b) => at[b.id] - at[a.id]); }
  return l.filter((t) => t.l === view);
}
export const completed = (s, view, now) => s.tasks.filter((t) => !t.p && t.ok && t.ok <= now - TICK_MS && (view < 0 || t.l === view)).sort((a, b) => b.ok - a.ok);
export const target = (s, view) => (s.lists.find((l) => l.id === view) || s.lists[0]).id;

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
/** The board: '' all, 'archive', 'bin' or '#label'. Pinned first, then the last changed. A locked note is found by its title only. */
export function board(s, view, q = '') {
  const w = norm(q).split(/\s+/).filter(Boolean);
  return s.notes.filter((n) => {
    if (view === 'bin') { if (!n.x) return false; } else if (n.x) return false;
    else if (view === 'archive') { if (!n.a) return false; } else if (n.a && !(w.length && !view)) return false;
    else if (view.startsWith('#') && !(n.tags || []).includes(view.slice(1))) return false;
    const text = norm([n.n, ...(n.k ? [] : [n.t, ...(n.l || []).map((x) => x[0]), ...(n.tags || [])])].join(' '));
    return w.every((x) => text.includes(x));
  }).sort((a, b) => (view === 'bin' ? b.x - a.x : (b.p ? 1 : 0) - (a.p ? 1 : 0) || b.at - a.at));
}
export const emptyNote = (n) => !n.n?.trim() && !n.t?.trim() && !(n.l || []).some((x) => x[0].trim()) && !(n.ph || []).length;

export async function pinOk(pin, { s, h, i }) {
  const salt = Uint8Array.from(s.match(/../g), (x) => parseInt(x, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: i }, key, 256));
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('') === h;
}
