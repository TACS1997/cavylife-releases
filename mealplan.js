// Meal plan: the same rules as MealPlan.kt (a week of built-in meals and your recipes, fitted to diet, allergies, dislikes,
// time, skill, budget and cuisines, sized to the daily target) and the shopping list. Planned meals are [day, slot, meal, x, out, logged].
import * as L from './logic.js';

export const ALLERGENS = ['gluten', 'milk', 'egg', 'fish', 'shellfish', 'nuts', 'peanut', 'soy'];
export const CUISINES = ['pt', 'med', 'asian', 'mex', 'intl'];
export const MEAL_SLOTS = ['b', 'x', 'l', 'a', 'd', 'e'];
const SLOT_TIMES = { b: [390, 600], x: [570, 690], l: [720, 870], a: [930, 1050], d: [1080, 1290], e: [1260, 1380] };
const GLUTEN = new Set('u169737 u168910 u174924 u172688 u172793 u174910 u173904 u169700 u175037 u174648 u171646 u174899 u172746 u174987 u172715 u174950 u172704 u172758 u172783 u170317 u170693 u173321'.split(' '));
const SHELL = new Set(['u175180', 'u174249', 'u174223']), SEEDS = new Set(['u170554', 'u169414', 'u170562']), PEANUT = new Set(['u173806', 'u172470']), SOY = new Set(['u172475', 'u172446', 'u168411']);

export function allergensOf(id, group) {
  const s = new Set();
  if (GLUTEN.has(id)) s.add('gluten');
  if (group === 'dairy' || id === 'u173180' || id === 'u167587') s.add('milk');
  if (group === 'egg' || id === 'u171009') s.add('egg');
  if (group === 'fish') s.add(SHELL.has(id) ? 'shellfish' : 'fish');
  if (group === 'nuts' && !SEEDS.has(id)) s.add('nuts');
  if (PEANUT.has(id)) s.add('peanut');
  if (SOY.has(id)) s.add('soy');
  return s;
}

/** Prefs as saved by Android (food.prefs): dis, avoid, min, easy, slots ("bld" or null), budget, cui. */
export const prefsOf = (o) => ({ dis: o?.dis || [], avoid: o?.avoid || [], min: o?.min ?? 60, easy: !!o?.easy, slots: o?.slots ?? null, budget: o?.budget ?? 2, cui: o?.cui || [] });

/** The meals in your eating window: from the fast's end until 30 minutes before the next one. */
export function fastingSlots(startMin, goalMin) {
  const len = 1440 - goalMin - 30; if (len < 30) return ['d'];
  const from = (startMin + goalMin) % 1440;
  const overlap = ([a, b]) => Math.max(...[-1440, 0, 1440].map((sh) => Math.max(0, Math.min(b, from + len + sh) - Math.max(a, from + sh))));
  const r = MEAL_SLOTS.filter((s) => overlap(SLOT_TIMES[s]) >= 30);
  return r.length ? r : ['d'];
}
export const planSlots = (p, auto) => { const l = (p.slots != null ? [...p.slots].filter((c) => MEAL_SLOTS.includes(c)) : auto).sort((a, b) => MEAL_SLOTS.indexOf(a) - MEAL_SLOTS.indexOf(b)); return l.length ? l : ['d']; };
const share = (c) => ({ b: 0.25, l: 0.35, d: 0.3 })[c] ?? 0.1;

// ---- meal text after a swap or a left-out food ----
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const w = (word) => `(?<![\\p{L}])${esc(word)}(?![\\p{L}])`;
const NOT_SPICE = '(?<!salt and )(?<!salt, )(?<!black )';
const RX = new Map(); const rx = (p, f = 'giu') => { const k = f + p; if (!RX.has(k)) RX.set(k, new RegExp(p, f)); const r = RX.get(k); r.lastIndex = 0; return r; };
const has = (t, word) => t.toLowerCase().includes(word.toLowerCase());
export const mentions = (text, words) => words.some((x) => has(text, x) && rx(NOT_SPICE + w(x), 'iu').test(text));
export function swapWords(text, words, to) {
  return [...words].sort((a, b) => b.length - a.length).reduce((t, word) => !has(t, word) ? t : t.replace(rx(NOT_SPICE + w(word)), (m) => (m[0] !== m[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to)), text);
}
export function dropWords(text, words, pt) {
  const joins = pt ? '(\\s*,\\s*|\\s+(?:e|com)\\s+)' : '(\\s*,\\s*|\\s+(?:and|with|or|plus)\\s+)';
  const art = pt ? '(?:(?:o|a|os|as|um|uma|uns|umas)\\s+)?' : '(?:(?:the|an|a|some|a few)\\s+)?';
  const adj = pt ? '' : '(?:(?:chopped|sliced|crushed|grated|diced|toasted|ground)\\s+)?';
  const after = pt ? '(?:\\s+(?:picad[ao]s?|às rodelas|aos cubos))?' : '';
  let t = text;
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    if (!has(t, word)) continue;
    t = t.replace(rx(joins + art + adj + NOT_SPICE + w(word) + after), '');
    t = t.replace(rx(`(?<![\\p{L}])${adj}${esc(word)}(?![\\p{L}])${after}${pt ? '(\\s*,\\s*|\\s+e\\s+)' : '(\\s*,\\s*|\\s+and\\s+)'}`), '');
  }
  t = t.trim(); return t ? t[0].toUpperCase() + t.slice(1) : t;
}

const entryOf = (f, g, name) => L.entry(f, g, name);
const sumK = (items) => items.reduce((a, e) => a + e[3], 0);

/** A built-in meal as you'd make it: disliked or unsafe foods swapped (same grams) or left out when a small extra. */
export function optionOf(m, foods, pt, p = prefsOf(null), sw = null) {
  const bad = (id) => p.dis.includes(id) || [...allergensOf(id, foods[id]?.g)].some((a) => p.avoid.includes(a));
  const name = (f) => (pt && f.pt ? f.pt : f.en);
  const ids = new Set(m.items.map((x) => x[0])), swaps = [];
  let title = pt ? m.pt : m.en, steps = (m.steps || []).map((s) => (pt ? s[1] : s[0]));
  const words = (id) => (sw?.words?.[id] ? sw.words[id][pt ? 1 : 0] : []);
  const items = [];
  for (const [id, g] of m.items) {
    const f = foods[id]; if (!f) return null;
    if (!sw || !bad(id)) { items.push(entryOf(f, g, name(f))); continue; }
    const altId = (sw.swaps[id] || []).find((x) => !ids.has(x) && !bad(x) && foods[x]), alt = altId && foods[altId];
    const mine = words(id), canDrop = sw.drop.includes(id) && !mentions(dropWords(title, mine, pt), mine);
    if (alt) {
      ids.add(alt.id); swaps.push([name(f), name(alt)]);
      const to = words(alt.id)[0]; if (to) { title = swapWords(title, mine, to); steps = steps.map((s) => swapWords(s, mine, to)); }
      items.push(entryOf(alt, g, name(alt)));
    } else if (canDrop) {
      swaps.push([name(f), null]); title = dropWords(title, mine, pt);
      steps = steps.map((s) => dropWords(s, mine, pt)).filter((s) => s.length > 3 && !mentions(s, mine));
    } else items.push(entryOf(f, g, name(f)));
  }
  if (sw) {
    const kept = new Set(items.flatMap((e) => words(e[0])));
    for (const id of p.dis) { const ws = words(id).filter((x) => !kept.has(x)); if (ws.length) steps = steps.map((s) => dropWords(s, ws, pt)); }
  }
  return { key: 'b:' + m.id, name: title, slot: m.slot, items, min: m.min, skill: m.skill, cost: m.cost, cuisine: m.cuisine, steps, swaps, alt: pt ? m.en : m.pt };
}
export const recipeOption = (r) => ({ key: 'r:' + r.id, name: r.name, slot: null, items: r.items, min: 0, skill: 0, cost: 0, cuisine: null, steps: [], swaps: [], alt: '' });
export const optionK = (o) => sumK(o.items);

export function suits(o, diet, p, foods, level = 3) {
  const groups = o.items.map((e) => foods[e[0]]?.g), c = o.items.reduce((a, e) => a + e[5], 0);
  const dietOk = diet === 'VEGETARIAN' ? !groups.some((g) => g === 'meat' || g === 'fish')
    : diet === 'VEGAN' ? !groups.some((g) => ['meat', 'fish', 'dairy', 'egg'].includes(g)) && !o.items.some((e) => e[0] === 'u169640')
      : diet === 'KETO' ? c <= 15 : diet === 'LOW_CARB' ? c <= 40 : true;
  if (!dietOk || o.items.some((e) => p.dis.includes(e[0]) || [...allergensOf(e[0], foods[e[0]]?.g)].some((a) => p.avoid.includes(a)))) return false;
  if (o.key.startsWith('r:')) return true;
  return (level < 1 || (o.min <= p.min && (!p.easy || o.skill === 0))) && (level < 2 || o.cost <= p.budget) && (level < 3 || !p.cui.length || p.cui.includes(o.cuisine));
}

/** Options for a slot; when the limits leave too few for a varied week, cuisine, then budget, then time/skill are let go. */
export function optionsFor(slot, all, diet, p, foods, slotKcal) {
  const fits = (o) => o.slot === slot || (o.slot === 'm' && (slot === 'l' || slot === 'd')) || (o.slot === 's' && 'xae'.includes(slot)) ||
    (o.slot == null && (slotKcal == null || (optionK(o) >= slotKcal * 0.5 && optionK(o) <= slotKcal * 2)));
  const mine = all.filter(fits), want = slot === 'l' || slot === 'd' ? 7 : 4;
  let got = [];
  for (let level = 3; level >= 0; level--) { got = mine.filter((o) => suits(o, diet, p, foods, level)); if (got.length >= want) break; }
  if (diet === 'HIGH_PROTEIN' && got.length >= 2 * want)
    got = [...got].sort((a, b) => b.items.reduce((s, e) => s + e[4], 0) / Math.max(1, optionK(b)) - a.items.reduce((s, e) => s + e[4], 0) / Math.max(1, optionK(a))).slice(0, Math.max(want, Math.floor(got.length / 2)));
  return got;
}
export const portion = (o, slotKcal) => (slotKcal == null || optionK(o) <= 0 ? 1 : Math.round(Math.min(1.6, Math.max(0.6, slotKcal / optionK(o))) * 10) / 10);

function rng(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const addDays = (day, n) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + n); return L.dayKey(d.getTime()); };

/** A 7-day plan from [start]: each slot gets an option used least so far and not in the last 2 days, picked at random. */
export function makePlan(start, all, diet, p, foods, kcal, seed = Date.now(), auto = ['b', 'l', 'd']) {
  const r = rng(seed), slots = planSlots(p, auto), total = slots.reduce((a, s) => a + share(s), 0), used = {}, out = [];
  for (let d = 0; d < 7; d++) {
    const day = addDays(start, d), recent = new Set(out.filter((x) => x[0] >= addDays(day, -2)).map((x) => x[2])), today = new Set();
    for (const slot of slots) {
      const target = kcal ? kcal * share(slot) / total : null;
      const free = optionsFor(slot, all, diet, p, foods, target).filter((o) => !today.has(o.key)); if (!free.length) continue;
      const score = (o) => (used[o.key] || 0) * 2 + (recent.has(o.key) ? 1 : 0), best = Math.min(...free.map(score));
      const pool = free.filter((o) => score(o) === best), pick = pool[Math.floor(r() * pool.length)];
      used[pick.key] = (used[pick.key] || 0) + 1; today.add(pick.key);
      out.push([day, slot, pick.key, portion(pick, target), false, false]);
    }
  }
  return out;
}

/** Another option for planned meal [i]: the least used one that isn't it (and not already that day). */
export function changePlanned(plan, i, all, diet, p, foods, kcal, seed = Date.now(), auto = ['b', 'l', 'd']) {
  const pm = plan[i]; if (!pm) return plan;
  let slots = planSlots(p, auto); if (!slots.includes(pm[1])) slots = [...slots, pm[1]];
  const target = kcal ? kcal * share(pm[1]) / slots.reduce((a, s) => a + share(s), 0) : null;
  const used = {}; for (const q of plan) used[q[2]] = (used[q[2]] || 0) + 1;
  const sameDay = new Set(plan.filter((q) => q[0] === pm[0]).map((q) => q[2]));
  const free = optionsFor(pm[1], all, diet, p, foods, target).filter((o) => o.key !== pm[2] && !sameDay.has(o.key)); if (!free.length) return plan;
  const least = Math.min(...free.map((o) => used[o.key] || 0)), pool = free.filter((o) => (used[o.key] || 0) === least), pick = pool[Math.floor(rng(seed)() * pool.length)];
  return plan.map((q, j) => (j === i ? [q[0], q[1], pick.key, portion(pick, target), false, false] : q));
}

/** Breakfasts, mains and snacks that fit, with no limit let go. */
export function fitCounts(all, diet, p, foods) {
  const ok = all.filter((o) => o.key.startsWith('b:') && suits(o, diet, p, foods));
  return [ok.filter((o) => o.slot === 'b').length, ok.filter((o) => o.slot === 'm').length, ok.filter((o) => o.slot === 's').length];
}

/** What to buy from [today] on (not eaten out, not logged yet): grams per food id. */
export function shopping(plan, today, byKey) {
  const need = {};
  for (const pm of plan) {
    if (pm[4] || pm[5] || pm[0] < today) continue;
    for (const e of byKey[pm[2]]?.items || []) if (e[0] !== 'quick' && e[2] > 0) need[e[0]] = (need[e[0]] || 0) + e[2] * pm[3];
  }
  return need;
}
