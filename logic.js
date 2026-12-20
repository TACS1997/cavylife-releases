// CavyLife web: pure rules (no page access), shared by the app and the tests (node web/logic.test.mjs).
// The data has the same shape as the Android app's backup data.json, so backups go both ways.

export const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000;

export function emptyState() {
  return { version: 1, profile: null, goalMin: 720, fasts: [], drinks: [], weights: [], workouts: [], meals: [], measures: [],
    toilet: [], hunger: [], owned: [], wear: {}, boughtAt: {}, badgeDates: {}, settings: {}, food: { profile: null, mine: [], recipes: [], recent: [], favs: [] } };
}

/** Fills keys a backup might lack, keeping everything else (Android-only data survives a web round trip). */
export function normalize(s) {
  const d = emptyState();
  for (const k of Object.keys(d)) if (s[k] === undefined || s[k] === null && k !== 'profile') s[k] = d[k];
  s.food = { ...d.food, ...s.food };
  return s;
}

// ---- fasting ----
export const STAGE_FROM = [0, 240, 480, 720, 960, 1080, 1440, 2160, 2880];
export const stageAt = (min) => { let i = 0; while (i + 1 < STAGE_FROM.length && STAGE_FROM[i + 1] <= Math.max(0, min)) i++; return i; };
export const activeFast = (s) => s.fasts.find((f) => f.end == null) || null;
export const lenMin = (f, now = Date.now()) => Math.floor(((f.end ?? now) - f.start) / MIN);
export const reachedGoal = (f, now = Date.now()) => lenMin(f, now) >= f.goalMin;

export function newId(list) { let id = Date.now(); while (list.some((x) => x.id === id)) id++; return id; }

export function startFast(s, at = Date.now()) {
  if (activeFast(s)) return s;
  s.fasts.push({ id: newId(s.fasts), start: at, end: null, goalMin: s.goalMin, hunger: null, energy: null, mood: null, note: '' });
  return s;
}
export function endFast(s, at = Date.now()) { const f = activeFast(s); if (f) f.end = Math.max(at, f.start); return s; }

/** Fasting days in a row up to today (a day counts when a fast that reached its goal ended that day). */
export function streak(s, now = Date.now()) {
  const days = new Set(s.fasts.filter((f) => f.end != null && reachedGoal(f)).map((f) => dayKey(f.end)));
  let n = 0, d = new Date(now);
  if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d.getTime()))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function dayKey(ms) { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export const startOfDay = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

// ---- water ----
export function waterTarget(s) {
  if (s.settings.waterTargetMl) return s.settings.waterTargetMl;
  const kg = currentKg(s);
  return kg ? Math.round(kg * 35 / 50) * 50 : 2000;
}
export const waterOn = (s, day) => s.drinks.filter((d) => dayKey(d.at) === day).reduce((a, d) => a + d.ml, 0);
export const glassMl = (s) => s.settings.glassMl || 250;

// ---- weight ----
export const sortedWeights = (s) => [...s.weights].sort((a, b) => a.at - b.at);
export const currentKg = (s) => sortedWeights(s).at(-1)?.kg ?? null;
export const bmi = (kg, cm) => (kg && cm ? kg / (cm / 100) ** 2 : null);

/** Change of the latest weight against the one about two weeks before it. */
export function weightChange(s) {
  const w = sortedWeights(s); if (w.length < 2) return null;
  const last = w.at(-1), ref = [...w].reverse().find((x) => x.at <= last.at - 14 * DAY) || w[0];
  return Math.round((last.kg - ref.kg) * 10) / 10;
}

// ---- food ----
/** Daily kcal and macros from the food profile (Mifflin-St Jeor), like foodTargets on Android without the watch and trend parts. */
export function foodTargets(s, now = Date.now()) {
  const fp = s.food.profile, pr = s.profile; if (!fp || !pr) return null;
  const kg = currentKg(s) || 70, age = Math.min(100, Math.max(14, new Date(now).getFullYear() - fp.born));
  const rest = 10 * kg + 6.25 * pr.heightCm - 5 * age + (fp.sex === 'MALE' ? 5 : -161);
  const tdee = rest * [1.2, 1.375, 1.55][Math.min(2, Math.max(0, fp.act || 0))];
  const factor = pr.mainGoal === 'LOSE_WEIGHT' ? 0.8 : pr.mainGoal === 'MUSCLE' ? 1.1 : 1;
  const floor = Math.max(rest, fp.sex === 'MALE' ? 1500 : 1200);
  const adjust = trendAdjust(s, now), kcal = fp.kcal ?? Math.round(Math.max(tdee * factor + adjust, floor) / 10) * 10;
  const p = Math.round(kg * (pr.mainGoal === 'MUSCLE' || fp.diet === 'HIGH_PROTEIN' ? 2 : 1.6));
  const fixed = fp.diet === 'KETO' ? 30 : fp.diet === 'LOW_CARB' ? 100 : null;
  let c, f;
  if (fixed != null) { c = fixed; f = Math.max(0, (kcal - p * 4 - c * 4) / 9); } else { f = kcal * 0.3 / 9; c = Math.max(0, (kcal - p * 4 - f * 9) / 4); }
  return { kcal, p, c: Math.round(c), f: Math.round(f), adjust: fp.kcal == null ? adjust : 0 };
}

/** Calories nudged by the weight trend of the last 3 weeks (like trendAdjust in Food.kt). */
export function trendAdjust(s, now = Date.now()) {
  const goal = s.profile?.mainGoal, w = s.weights.filter((x) => x.at >= now - 21 * DAY && x.at <= now).sort((a, b) => a.at - b.at);
  if (!goal || w.length < 3 || w.at(-1).at - w[0].at < 10 * DAY) return 0;
  const perWeek = (w.at(-1).kg - w[0].kg) / ((w.at(-1).at - w[0].at) / (7 * DAY));
  if (goal === 'LOSE_WEIGHT') return perWeek > -0.1 ? -150 : perWeek < -0.01 * w.at(-1).kg ? 150 : 0;
  if (goal === 'MUSCLE') return perWeek < 0 ? 150 : perWeek > 0.5 ? -100 : 0;
  return 0;
}

/** A food entry is [foodId, name, grams, kcal, protein, carbs, fat] (as on Android). */
export function entry(food, g, name) {
  const x = g / 100, r = (v) => Math.round(v * x * 10) / 10;
  return [food.id, name, g, r(food.k), r(food.p), r(food.c), r(food.f)];
}
export function mealTotals(meals) {
  const t = { k: 0, p: 0, c: 0, f: 0 };
  for (const m of meals) { if (m.foods) for (const e of m.foods) { t.k += e[3]; t.p += e[4]; t.c += e[5]; t.f += e[6]; } else if (m.kcal) t.k += m.kcal; }
  return t;
}

export const fold = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const singular = (w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
/** Every word of [q] must start a word of the food's names (accents and plurals ignored); dishes before products. */
export function foodSearch(q, foods) {
  const words = fold(q).split(/[^a-z0-9%]+/).filter(Boolean).map(singular);
  if (!words.length) return [];
  const hits = [];
  for (const f of foods) {
    const keys = (f._k ||= fold(`${f.en} ${f.pt}`).split(/[^a-z0-9%]+/).filter(Boolean).map(singular));
    if (words.every((w) => keys.some((k) => k.startsWith(w)))) hits.push(f);
  }
  const product = (f) => (f.id.startsWith('o') ? 1 : 0);
  return hits.sort((a, b) => product(a) - product(b) || a.pt.length - b.pt.length).slice(0, 80);
}

// ---- exercise ----
/** Best set of an exercise in finished workouts (kg first, then reps). */
export function bestSet(s, ex, exceptId) {
  let best = null;
  for (const w of s.workouts) if (w.end != null && w.id !== exceptId) for (const st of w.steps || []) if (st.ex === ex)
    for (const set of st.sets || []) if (set.d && !set.w && (!best || set.kg > best.kg || set.kg === best.kg && set.r > best.r)) best = set;
  return best;
}
export const workoutVolume = (w) => (w.steps || []).reduce((a, st) => a + (st.sets || []).filter((x) => x.d).reduce((b, x) => b + x.kg * x.r, 0), 0);
export function newWorkout(s, at = Date.now(), activity = 'WEIGHTS') {
  return { id: newId(s.workouts), start: at, end: null, activity, name: '', intensity: 1, steps: [], source: 'manual', hcId: null, avgHr: null,
    maxHr: null, current: 0, emoji: '', move: null, focus: null, planDay: null, parts: [], place: null, partner: null, pTurn: false, flights: 0, pFirst: false };
}
export const newStep = (ex) => ({ ex, lo: 8, hi: 12, rest: 90, timed: false, group: null, kind: 'main', sets: [{ r: 10, kg: 0, d: false, w: false }], pSets: [], together: null });

// ---- levels (same XP as Levels.kt) ----
export function xp(s) {
  const fasts = s.fasts.filter((f) => f.end != null), ws = s.workouts.filter((w) => w.end != null);
  const target = waterTarget(s), days = {};
  for (const d of s.drinks) days[dayKey(d.at)] = (days[dayKey(d.at)] || 0) + d.ml;
  return fasts.length * 10 + fasts.filter((f) => reachedGoal(f)).length * 5 + ws.filter((w) => w.activity !== 'STAIRS').length * 10 +
    Math.floor(ws.filter((w) => w.activity === 'STAIRS').reduce((a, w) => a + (w.flights || 0), 0) / 5) + Object.values(days).filter((v) => v >= target).length * 3;
}
export function levelOf(x) { let n = 1; while (x >= 100 * n) { x -= 100 * n; n++; } return { n, into: x, need: 100 * n }; }

// ---- time text ----
export const hm = (min) => `${Math.floor(min / 60)}h ${String(Math.floor(min % 60)).padStart(2, '0')}m`;
export const clock = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
