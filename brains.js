// The app's "brains", ported from Progress.kt, Fasting.kt and Exercise.kt: the fasting coach, the weight forecast,
// insights from your history, meal-timing tips, the exercise tip and the day's timeline. Pure: no page access.
import * as L from './logic.js';

const { MIN, HOUR, DAY } = L;
const finished = (s) => s.fasts.filter((f) => f.end != null).sort((a, b) => b.start - a.start); // newest first, like Android
const median = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const minOfDay = (ms) => { const d = new Date(ms); return d.getHours() * 60 + d.getMinutes(); };
const maxFast = (s) => s.settings.maxFastMin || 2880;

// ---- coach (it only suggests; the user accepts) ----
function struggled(f, taps) {
  const len = f.end - f.start;
  return L.lenMin(f) < f.goalMin || (f.hunger ?? 0) >= 4 || taps.some((t) => t.fastId === f.id && t.at >= f.start + len * 3 / 4);
}
const comfortable = (f, taps) => L.reachedGoal(f) && (f.hunger ?? 3) <= 3 && (f.energy ?? 3) >= 3 && !struggled(f, taps);

/** A new goal to suggest (minutes), or null: down after 2 of the last 3 fasts struggled, up +30 after 3 comfortable ones. */
export function coachSuggestion(s, now = Date.now()) {
  if (s.settings.autoAdjust === false) return null;
  const done = finished(s), newest = done[0], taps = s.hunger || [];
  if (!newest || newest.id === s.settings.coachHandled) return null;
  if (struggled(newest, taps) && done.slice(0, 3).filter((f) => struggled(f, taps)).length >= 2) {
    const cut = L.lenMin(newest) < newest.goalMin - 60 ? 60 : 30, g = Math.max(720, s.goalMin - cut);
    return g < s.goalMin ? g : null;
  }
  const atGoal = []; for (const f of done) { if (f.goalMin !== s.goalMin || atGoal.length === 3) break; atGoal.push(f); }
  if (atGoal.length === 3 && atGoal.every((f) => comfortable(f, taps)) && now - (s.settings.lastIncreaseAt || 0) >= 3 * DAY) {
    const g = Math.min(s.goalMin + 30, maxFast(s)); return g > s.goalMin ? g : null;
  }
  return null;
}
/** What the coach watches when it has nothing to suggest. */
export function coachStatus(s, now = Date.now()) {
  if (s.settings.autoAdjust === false) return { k: 'off' };
  const done = finished(s), newest = done[0], taps = s.hunger || [];
  if (!newest) return { k: 'none' };
  if (struggled(newest, taps)) return { k: 'struggled' };
  if (s.goalMin >= maxFast(s)) return { k: 'max' };
  const until = (s.settings.lastIncreaseAt || 0) + 3 * DAY;
  if (now < until) return { k: 'wait', until };
  let good = 0; for (const f of done) { if (f.goalMin !== s.goalMin || !comfortable(f, taps)) break; good++; }
  return { k: 'building', good: Math.min(3, good), next: Math.min(s.goalMin + 30, maxFast(s)) };
}
export function acceptCoach(s, goal, now = Date.now()) {
  const up = goal > s.goalMin;
  s.goalMin = Math.min(Math.max(720, goal), maxFast(s));
  const f = L.activeFast(s); if (f) f.goalMin = s.goalMin;
  s.settings.coachHandled = finished(s)[0]?.id || 0; if (up) s.settings.lastIncreaseAt = now;
}
export const dismissCoach = (s) => { s.settings.coachHandled = finished(s)[0]?.id || 0; };

// ---- weight ----
export function weightTrend(ws) { let t = null; return [...ws].sort((a, b) => a.at - b.at).map((w) => { t = t == null ? w.kg : t + 0.25 * (w.kg - t); return [w.at, t]; }); }

const MET = { WALK: 3.5, RUN: 9.8, BIKE: 7.5, SWIM: 7, WEIGHTS: 5, YOGA: 2.5, HIIT: 8, OTHER: 5, STAIRS: 8 };
export const met = (a, i = 1) => (MET[a] ?? 5) * (i === 0 ? 0.75 : i === 2 ? 1.3 : 1);
export const counts = (w) => !(w.activity === 'WALK' && w.end != null && w.end - w.start < 10 * MIN);
export function workoutKcal(w, kg, now = Date.now()) {
  if (w.parts?.length) return w.parts.reduce((a, p) => a + workoutKcal(p, kg, now), 0);
  if (w.activity === 'STAIRS') return Math.round(met('STAIRS') * kg * (w.flights || 0) * 15 / 3600);
  return Math.floor(met(w.activity, w.intensity ?? 1) * kg * Math.max(0, ((w.end ?? now) - w.start) / MIN) / 60);
}

/** Where the weight is heading (like forecast() in Progress.kt): habits first, the real slope as weigh-ins come in. [extra]: what-ifs. */
export function forecast(s, now = Date.now(), extra = []) {
  const target = s.profile?.targetKg; if (!target || !s.weights.length) return null;
  const trend = weightTrend(s.weights), [at, kg] = trend.at(-1), kgBody = L.currentKg(s), month = now - 28 * DAY;
  const first = Math.min(...[...s.fasts.map((f) => f.start), ...s.workouts.map((w) => w.start)], now);
  const weeks = Math.min(4, Math.max(1, (now - Math.max(month, first)) / (7 * DAY)));
  const fastsWeek = s.fasts.filter((f) => f.end != null && f.end >= month && f.end - f.start >= 16 * HOUR).length / weeks;
  const recent = s.workouts.filter((w) => w.end != null && w.end >= month && counts(w));
  const avg = recent.length ? recent.reduce((a, w) => a + workoutKcal(w, kgBody, now), 0) / recent.length : 0;
  const wKcal = Math.max(avg, 6 * kgBody * 0.75);
  const habits = -(fastsWeek * 400 + recent.reduce((a, w) => a + workoutKcal(w, kgBody, now), 0) / weeks) / 7700;
  const pts = s.weights.filter((w) => w.at >= now - 56 * DAY).sort((a, b) => a.at - b.at);
  const days = pts.length >= 2 ? (pts.at(-1).at - pts[0].at) / DAY : 0;
  const trust = days >= 2 ? Math.min(1, days / 28) * Math.min(1, pts.length / 6) : 0;
  let observed = 0;
  if (trust > 0) {
    const xs = pts.map((p) => (p.at - pts[0].at) / DAY), ys = pts.map((p) => p.kg), mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    observed = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0) * 7;
  }
  const more = (extra.includes('longer') ? (fastsWeek < 1 ? 7 : fastsWeek) * 100 : 0) + (extra.includes('workout') ? wKcal : 0) + (extra.includes('less') ? 7 * 200 : 0);
  const perWeek = trust * observed + (1 - trust) * habits - more / 7700;
  const dateAt = (rate) => { const left = target - kg; if (Math.abs(left) < 0.05) return now; if (rate === 0 || left / rate <= 0 || left / rate > 156) return null; return at + left / rate * 7 * DAY; };
  const spread = 0.6 - 0.4 * trust;
  return { fromAt: at, fromKg: kg, target, perWeek, date: dateAt(perWeek), lo: dateAt(perWeek * (1 + spread)), hi: dateAt(perWeek * (1 - spread)), sure: trust >= 0.75 ? 2 : trust >= 0.3 ? 1 : 0, weighIns: Math.max(1, pts.length) };
}

// ---- insights (10+ finished fasts over 14+ days) ----
export const hungerByHour = (s) => { const o = Array(24).fill(0); for (const h of s.hunger || []) o[new Date(h.at).getHours()]++; return o; };
export function insights(s) {
  const done = finished(s); if (done.length < 10 || done[0].end - done.at(-1).start < 14 * DAY) return [];
  const out = [], early = done.filter((f) => { const h = new Date(f.start).getHours(); return h >= 4 && h <= 19; }), late = done.filter((f) => !early.includes(f));
  if (early.length >= 3 && late.length >= 3) {
    const e = Math.floor(early.filter((f) => L.reachedGoal(f)).length * 100 / early.length), l = Math.floor(late.filter((f) => L.reachedGoal(f)).length * 100 / late.length);
    if (Math.abs(e - l) >= 20) out.push({ k: 'start', e, l });
  }
  const hours = hungerByHour(s); if (hours.reduce((a, b) => a + b, 0) >= 10) out.push({ k: 'hunger', hour: hours.indexOf(Math.max(...hours)) });
  const rated = done.filter((f) => f.energy != null), lg = rated.filter((f) => L.lenMin(f) >= 960), sh = rated.filter((f) => L.lenMin(f) < 960);
  if (lg.length >= 3 && sh.length >= 3) { const avg = (l) => l.reduce((a, f) => a + f.energy, 0) / l.length, d = avg(lg) - avg(sh); if (Math.abs(d) >= 0.5) out.push({ k: 'energy', longBetter: d > 0 }); }
  const rw = s.weights.filter((w) => w.at >= done[0].end - 14 * DAY).sort((a, b) => a.at - b.at);
  if (rw.length >= 2 && rw.at(-1).at - rw[0].at >= 7 * DAY) out.push({ k: 'weight', perWeek: (rw.at(-1).kg - rw[0].kg) / ((rw.at(-1).at - rw[0].at) / (7 * DAY)) });
  return out;
}

// ---- meals and fasting ----
export const windowMin = (goalMin) => Math.max(0, 1440 - goalMin);
/** Tips on how fasting fits the meals of the last two weeks (like mealTips in Fasting.kt). */
export function mealTips(s, now = Date.now()) {
  const out = [], meals = s.meals.filter((m) => m.at >= now - 14 * DAY && m.at <= now); if (!meals.length) return out;
  const done = s.fasts.filter((f) => f.end != null).sort((a, b) => a.start - b.start), win = windowMin(s.goalMin), starts = s.fasts.map((f) => f.start).sort((a, b) => a - b);
  const recent = done.map((f) => [f.end + win * MIN + 30 * MIN, starts.find((x) => x > f.end) ?? Infinity]).filter((r) => r[1] > now - 7 * DAY);
  const late = meals.filter((m) => m.at > now - 7 * DAY && recent.some(([after, next]) => m.at > after && m.at < next));
  if (late.length >= 3 && s.goalMin > 720) out.push({ k: 'late', a: late.length, b: s.goalMin - 60 });
  const spans = done.slice(-7).map((f) => { const inWin = meals.filter((m) => m.at >= f.end && m.at <= f.end + win * MIN); return inWin.length ? Math.floor((Math.max(...inWin.map((m) => m.at)) - f.end) / MIN) : null; }).filter((x) => x != null);
  if (spans.length >= 3 && win >= 120 && spans.every((x) => x <= win / 2)) out.push({ k: 'unused', a: Math.floor(median(spans) / 60) + 1, b: s.goalMin + 60 });
  const byDay = {}; for (const m of meals) (byDay[L.dayKey(m.at)] ||= []).push(m.at);
  const firsts = Object.values(byDay).map((d) => minOfDay(Math.min(...d)));
  if (s.profile && firsts.length >= 4) {
    const first = median(firsts), start = (first + win) % 1440, diff = Math.min(Math.abs(start - s.profile.usualStartMin), 1440 - Math.abs(start - s.profile.usualStartMin));
    if (diff >= 60) out.push({ k: 'first', a: first, b: start });
  }
  const gaps = done.filter((f) => f.start > now - 14 * DAY).map((f) => { const b = meals.filter((m) => m.at < f.start && m.at > f.start - 6 * HOUR); return b.length ? Math.floor((f.start - Math.max(...b.map((m) => m.at))) / MIN) : null; }).filter((x) => x != null);
  if (gaps.length >= 3 && median(gaps) >= 45) out.push({ k: 'start', a: median(gaps) });
  const y = new Date(now); y.setDate(y.getDate() - 1); const yd = s.meals.filter((m) => L.dayKey(m.at) === L.dayKey(y.getTime()));
  if (yd.filter((m) => m.size === 0).length >= 3 || yd.length >= 5) out.push({ k: 'snacks', a: yd.length });
  return out;
}
/** The last meal in the 6 hours before [now]: a fast started now probably began then. */
export const lastMealBefore = (s, now = Date.now()) => s.meals.filter((m) => m.at <= now && m.at > now - 6 * HOUR).sort((a, b) => b.at - a.at)[0] || null;

/** Gentle fasting-aware exercise tip (the heart-rate one needs a watch: left out). */
export function exerciseTip(s, now = Date.now()) {
  const f = L.activeFast(s);
  if (f && L.lenMin(f, now) >= 960) return 'extip_long_fast';
  if (f && L.lenMin(f, now) >= 720) return 'extip_fasted_cardio';
  if (!f && s.workouts.some((w) => w.activity === 'WEIGHTS' && w.end != null && L.dayKey(w.start) === L.dayKey(now))) return 'extip_protein';
  const days = new Set(s.workouts.filter((w) => w.start >= L.startOfDay(now) - 5 * DAY).map((w) => L.dayKey(w.start)));
  if (days.size >= 5) return 'extip_rest_day';
  return 'extip_walk';
}

/** Fasting stats: count, average and longest minutes, % at goal; current and best streak. */
export function fastStats(s, now = Date.now()) {
  const f = finished(s); if (!f.length) return { count: 0, avg: 0, longest: 0, pct: 0, streak: 0, best: 0 };
  const lens = f.map((x) => L.lenMin(x)), days = [...new Set(f.filter((x) => L.reachedGoal(x)).map((x) => L.dayKey(x.end)))].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) { const p = prev && new Date(prev + 'T12:00'); if (p) p.setDate(p.getDate() + 1); run = p && L.dayKey(p.getTime()) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { count: f.length, avg: Math.round(lens.reduce((a, b) => a + b, 0) / lens.length), longest: Math.max(...lens), pct: Math.floor(f.filter((x) => L.reachedGoal(x)).length * 100 / f.length), streak: L.streak(s, now), best };
}

/** Last week, Monday to Sunday (like weekRecap in Levels.kt). */
export function weekRecap(s, now = Date.now()) {
  const d = new Date(L.startOfDay(now)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7);
  const from = d.getTime(), to = from + 7 * DAY, fasts = s.fasts.filter((f) => f.end != null && f.end >= from && f.end < to);
  const ws = s.workouts.filter((w) => w.end != null && counts(w) && w.start >= from && w.start < to && w.activity !== 'STAIRS'), target = L.waterTarget(s), days = {};
  for (const x of s.drinks.filter((x) => x.at >= from && x.at < to)) days[L.dayKey(x.at)] = (days[L.dayKey(x.at)] || 0) + x.ml;
  const lastIn = s.weights.filter((w) => w.at >= from && w.at < to).sort((a, b) => b.at - a.at)[0], lastBefore = s.weights.filter((w) => w.at < from).sort((a, b) => b.at - a.at)[0];
  return { monday: from, fasts: fasts.length, goals: fasts.filter((f) => L.reachedGoal(f)).length, longest: Math.max(0, ...fasts.map((f) => L.lenMin(f))), workouts: ws.length,
    workoutMin: ws.reduce((a, w) => a + Math.floor((w.end - w.start) / MIN), 0), waterDays: Object.values(days).filter((v) => v >= target).length,
    weight: lastIn && lastBefore ? Math.round((lastIn.kg - lastBefore.kg) * 10) / 10 : null };
}

// ---- the day: events for the 24 h dial and the timeline ----
/** Drinks less than [gap] minutes apart are one group (like drinkGroups). */
export function drinkGroups(drinks, gap = 20) {
  const out = []; for (const d of [...drinks].sort((a, b) => a.at - b.at)) { const g = out.at(-1); if (g && d.at - g.at(-1).at <= gap * MIN) g.push(d); else out.push([d]); }
  return out;
}
/** Everything that happened between [from] and [to], oldest first: {at, k: fast_start|fast_end|meal|water|workout|weight|hunger|pee|poop, ref}. */
export function dayEvents(s, from, to) {
  const ev = [], inside = (t) => t >= from && t < to;
  for (const f of s.fasts) { if (inside(f.start)) ev.push({ at: f.start, k: 'fast_start', ref: f }); if (f.end != null && inside(f.end)) ev.push({ at: f.end, k: 'fast_end', ref: f }); }
  for (const m of s.meals) if (inside(m.at)) ev.push({ at: m.at, k: 'meal', ref: m });
  for (const g of drinkGroups(s.drinks.filter((d) => inside(d.at)))) ev.push({ at: g[0].at, k: 'water', ref: g });
  for (const w of s.workouts) if (inside(w.start) && w.end != null && counts(w)) ev.push({ at: w.start, k: 'workout', ref: w });
  for (const w of s.weights) if (inside(w.at)) ev.push({ at: w.at, k: 'weight', ref: w });
  for (const h of s.hunger || []) if (inside(h.at)) ev.push({ at: h.at, k: 'hunger', ref: h });
  for (const t of s.toilet || []) if (inside(t[1])) ev.push({ at: t[1], k: t[2] ? 'poop' : 'pee', ref: t });
  return ev.sort((a, b) => a.at - b.at);
}
