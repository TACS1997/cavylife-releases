// The workout maker, ported from Exercise.kt: picks a focus from muscle recovery and the weekly split, the most rested
// muscles under their weekly sets, exercises you can do where you train, and each one's sets, reps and weight
// (double progression from last time, else a start weight from body weight). Exercises: web/data/exercises.json.
import * as L from './logic.js';
import { counts } from './brains.js';

const { HOUR, DAY } = L;
export const MUSCLES = ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abdominals', 'lats', 'middle back', 'lower back', 'traps', 'neck', 'quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'];
const BIG = new Set(['quadriceps', 'hamstrings', 'glutes', 'chest', 'lats', 'middle back', 'lower back']);
export const recoveryHours = (m) => (BIG.has(m) ? 48 : 36);
export const FOCUS = {
  FULL: ['chest', 'lats', 'quadriceps', 'hamstrings', 'shoulders', 'abdominals', 'glutes', 'middle back'], UPPER: ['chest', 'lats', 'shoulders', 'middle back', 'biceps', 'triceps'],
  LOWER: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abdominals'], PUSH: ['chest', 'shoulders', 'triceps'], PULL: ['lats', 'middle back', 'biceps', 'traps'], LEGS: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
};
const SPLIT = (days) => (!days || days <= 1 ? ['FULL'] : days === 2 || days === 4 ? ['UPPER', 'LOWER'] : ['LEGS', 'PULL', 'PUSH']);
/** Where you train: the equipment there. */
export const PLACES = { gym: null, home: new Set(['body only', 'dumbbell', 'bands', 'kettlebells', 'exercise ball', 'foam roll', 'medicine ball']), body: new Set(['body only']) };

const BIG_LIFTS = ['squat', 'deadlift', 'bench press', 'military press', 'shoulder press', 'overhead press', 'bent over barbell row', 'pullups', 'pull-up', 'chin-up', 'hip thrust', 'leg press', 'dips'];
export function kindOf(e) {
  const n = e.en.toLowerCase();
  if (e.force === 'static' || e.cat === 'stretching' || e.cat === 'cardio') return 'TIMED';
  if (e.mu.includes('abdominals')) return 'CORE';
  if (e.mech === 'compound' && BIG_LIFTS.some((x) => n.includes(x)) && !n.includes('lunge')) return 'BIG';
  return e.mech === 'compound' ? 'MULTI' : 'ISO';
}
export function moveFor(e) {
  const p = e.mu, n = e.en.toLowerCase();
  if (e.cat === 'stretching') return 'STRETCH';
  if (e.cat === 'cardio' && ['walk', 'run', 'jog'].some((x) => n.includes(x))) return 'WHEEL';
  if (e.cat === 'cardio' || e.cat === 'plyometrics') return 'JUMP';
  if (e.cat === 'strongman') return 'CARRY';
  if (p.includes('abdominals')) return 'CORE';
  if (['quadriceps', 'glutes', 'adductors', 'abductors'].some((m) => p.includes(m))) return ['lunge', 'split', 'step'].some((x) => n.includes(x)) ? 'LUNGE' : 'SQUAT';
  if (p.includes('hamstrings') || p.includes('lower back')) return 'HINGE';
  if (p.includes('calves')) return 'SQUAT';
  return e.force === 'pull' ? 'PULL' : e.force === 'push' ? 'PUSH' : 'CARRY';
}
/** Sets, reps (seconds when timed) and rest by kind, shifted by goal, experience and today's energy. */
export function scheme(e, goal, exp, feel = 'NORMAL') {
  if (e.cat === 'cardio') return { sets: 1, lo: 1200, hi: 1200, rest: 0, timed: true };
  const k = kindOf(e), base = { BIG: [3, 6, 10, 150], MULTI: [3, 8, 12, 90], ISO: [3, 10, 15, 60], CORE: [3, 12, 20, 45], TIMED: [3, 30, 60, 45] }[k];
  let sets = base[0] + (goal === 'MUSCLE' && (k === 'BIG' || k === 'MULTI') ? 1 : 0);
  if (exp === 'NEW') sets = Math.min(sets, 3);
  sets += feel === 'TIRED' ? -1 : feel === 'GREAT' ? 1 : 0;
  const f = goal === 'MUSCLE' ? 1 : goal === 'DISCIPLINE' ? 0.85 : 0.75;
  return { sets: Math.min(5, Math.max(2, sets)), lo: base[1], hi: base[2], rest: Math.max(30, Math.floor(base[3] * f)), timed: k === 'TIMED' };
}
const levelOk = (lv, exp) => (exp === 'NEW' ? lv === 'beginner' : exp === 'SOME' ? lv !== 'expert' : true);
// "other" equipment needs gear a place rarely has (as on Android, where it must be ticked).
export const usable = (db, gear) => db.filter((e) => e.cat !== 'stretching' && e.cat !== 'cardio' && e.eq !== 'other' && (!gear || gear.has(e.eq)));
// shortcut: jumps, Olympic lifts and strongman only for the experienced (Android leaves them to the score); revisit if missed.
const HARD_CATS = new Set(['plyometrics', 'olympic weightlifting', 'strongman']);
export const AVOID = ['KNEES', 'LOWER_BACK', 'SHOULDERS', 'WRISTS', 'NECK'];
export function loads(e, a) {
  const n = e.en.toLowerCase(), m = moveFor(e);
  if (a === 'KNEES') return m === 'SQUAT' || m === 'LUNGE' || m === 'JUMP' || e.mu.includes('quadriceps');
  if (a === 'LOWER_BACK') return m === 'HINGE' || [...e.mu, ...e.sec].includes('lower back') || ['olympic weightlifting', 'strongman', 'powerlifting'].includes(e.cat);
  if (a === 'SHOULDERS') return e.mu.includes('shoulders') || ['overhead', 'military', 'behind the neck', 'dip'].some((x) => n.includes(x));
  if (a === 'WRISTS') return e.mu.includes('forearms') || ['push-up', 'pushup', 'wrist', 'front squat', 'clean'].some((x) => n.includes(x));
  return e.mu.includes('neck') || e.mu.includes('traps');
}

const LEGS = ['quadriceps', 'hamstrings', 'glutes', 'calves'];
function activityLoad(w) {
  if ((w.steps || []).length || w.end == null) return {};
  if (w.activity === 'STAIRS') return Object.fromEntries(['quadriceps', 'glutes', 'calves'].map((m) => [m, Math.min(0.5, Math.max(0.05, 0.3 * (w.flights || 0) / 20))]));
  const [ms, share] = { WALK: [LEGS, 0.1], RUN: [LEGS, 0.8], BIKE: [['quadriceps', 'glutes', 'calves'], 0.6], SWIM: [['lats', 'shoulders', 'chest', 'triceps'], 0.6], HIIT: [[...LEGS, 'abdominals', 'shoulders', 'chest'], 0.7] }[w.activity] || [[], 0];
  const f = share * Math.min(1.5, Math.max(0.3, (w.end - w.start) / 60000 / 45)) * (0.7 + 0.3 * Math.min(2, Math.max(0, w.intensity ?? 1)));
  return Object.fromEntries(ms.map((m) => [m, f]));
}
const working = (st) => (st.kind || 'main') === 'main';
/** Readiness per muscle (0..1) and hours left: hours since trained ÷ hours it needs; helper muscles need half. */
export function recovery(workouts, byId, now = Date.now()) {
  const r = Object.fromEntries(MUSCLES.map((m) => [m, { ready: 1, left: 0 }]));
  const hit = (m, need, hours) => { if (need <= 0 || !r[m]) return; const ready = Math.min(1, Math.max(0, hours / need)); if (ready < r[m].ready) r[m] = { ready, left: Math.max(0, Math.ceil(need - hours)) }; };
  for (const w of workouts.flatMap((x) => [x, ...(x.parts || [])])) {
    if (w.end == null) continue;
    const hours = (now - w.end) / HOUR;
    for (const [m, load] of Object.entries(activityLoad(w))) hit(m, recoveryHours(m) * Math.min(1, load), hours);
    for (const st of w.steps || []) {
      if (!working(st) || !(st.sets || []).some((x) => x.d && !x.w)) continue;
      const e = byId[st.ex]; if (!e) continue;
      for (const m of e.mu) hit(m, recoveryHours(m), hours);
      for (const m of e.sec) hit(m, recoveryHours(m) * 0.5, hours);
    }
  }
  return r;
}
export const weeklyTarget = (exp) => (exp === 'NEW' ? 10 : exp === 'SOME' ? 12 : 16);
export const WEEKLY_CAP = 20;
export const mondayOf = (at) => { const d = new Date(L.startOfDay(at)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
/** Working sets per muscle of workouts started in [from, to): main muscle 1 a set, helpers ½. */
export function setsIn(workouts, byId, from, to = Infinity) {
  const out = {};
  for (const w of workouts) {
    if (w.end == null || w.start < from || w.start >= to) continue;
    for (const st of w.steps || []) {
      if (!working(st)) continue; const e = byId[st.ex]; if (!e) continue;
      const n = (st.sets || []).filter((x) => x.d && !x.w).length; if (!n) continue;
      for (const m of e.mu) out[m] = (out[m] || 0) + n; for (const m of e.sec) out[m] = (out[m] || 0) + n / 2;
    }
  }
  return out;
}
export function isDeloadWeek(workouts, now = Date.now()) {
  const per = {}; for (const w of workouts) if (w.end != null && (w.steps || []).some(working)) per[mondayOf(w.start)] = (per[mondayOf(w.start)] || 0) + 1;
  let wk = mondayOf(now) - 7 * DAY, streak = 0; while ((per[wk] || 0) >= 2) { streak++; wk -= 7 * DAY; }
  return streak > 0 && streak % 4 === 0;
}
export function lastSets(workouts, exId) {
  for (const w of workouts.filter((x) => x.end != null).sort((a, b) => b.start - a.start)) {
    const st = (w.steps || []).find((x) => x.ex === exId); const sets = st?.sets?.filter((x) => x.d && !x.w);
    if (sets?.length) return sets;
  }
  return null;
}
const roundW = (kg) => Math.round(kg / 2.5) * 2.5;
const keep = (kg) => (kg <= 0 || kg % 2.5 === 0 ? kg : Math.max(2.5, Math.floor(kg / 2.5) * 2.5));
/** Double progression: +1 rep until the top of the range, then more weight back at the bottom; 2+ reps short = 10% lighter. */
export function suggestion(last, lo, hi, timed = false, inc = 2.5) {
  const kg = Math.max(...last.map((x) => x.kg)), reps = Math.min(...last.filter((x) => x.kg === kg).map((x) => x.r));
  const said = last.filter((x) => x.ef > 0), hard = said.some((x) => x.ef === 3), easy = said.length && said.every((x) => x.ef === 1);
  if (timed) return { r: Math.min(reps + 5, Math.max(hi, reps)), kg };
  if (hard && kg > 0) return { r: reps, kg: keep(kg) };
  if ((easy && kg > 0 && reps >= lo) || (reps >= hi && kg > 0)) return { r: lo, kg: roundW(kg + inc) };
  if (kg > 0 && reps <= lo - 2) return { r: lo, kg: Math.max(2.5, roundW(kg * 0.9)) };
  return { r: reps + 1, kg: keep(kg) };
}
export const increment = (e) => (kindOf(e) === 'BIG' && ['SQUAT', 'HINGE'].includes(moveFor(e)) ? 5 : 2.5);
function bodyShare(e) {
  if (e.eq !== 'body only' || kindOf(e) === 'TIMED') return null;
  const n = e.en.toLowerCase();
  if (n.includes('bench dip')) return 0.5;
  if (['dip', 'pull', 'chin', 'muscle up'].some((x) => n.includes(x))) return 1;
  return { PUSH: 0.64, SQUAT: 0.7, LUNGE: 0.7, JUMP: 0.8, HINGE: 0.5, CORE: 0.3 }[moveFor(e)] ?? 0.6;
}
function startRatio(e) {
  const m = moveFor(e), iso = kindOf(e) === 'ISO', n = e.en.toLowerCase(), has = (...w) => w.some((x) => n.includes(x));
  if (e.eq === 'barbell') return iso ? 0.2 : m === 'SQUAT' || m === 'HINGE' ? 0.5 : has('shoulder', 'military', 'overhead') ? 0.25 : m === 'PULL' ? 0.35 : 0.4;
  if (e.eq === 'dumbbell') return has('lateral', 'front raise', 'rear delt', 'reverse fly', 'upright') ? 0.04 : has('curl', 'kickback', 'fly', 'flye', 'pullover', 'extension') ? 0.06 : has('shrug', 'deadlift', 'farmer') ? 0.15 : has('row') ? 0.14 : has('press', 'bench') ? 0.12 : iso ? 0.06 : 0.1;
  if (e.eq === 'kettlebells') return 0.12;
  if (e.eq === 'e-z curl bar') return 0.15;
  const t = [[['leg press'], 1], [['hack squat', 'calf'], 0.5], [['abduct', 'adduct', 'hip '], 0.35], [['leg extension'], 0.3], [['leg curl', 'hamstring curl'], 0.25], [['pulldown', 'pull-down', 'pull down'], 0.4], [['row'], 0.35],
    [['chest press', 'bench press', 'incline press'], 0.35], [['shoulder press', 'overhead press'], 0.25], [['pec deck', 'butterfly', 'rear delt'], 0.25], [['crossover', 'cable fly', 'flye', ' fly'], 0.1], [['lateral raise', 'front raise'], 0.08],
    [['face pull'], 0.15], [['curl', 'pushdown', 'push-down', 'triceps', 'tricep'], 0.15], [['crunch', 'ab ', 'abdominal', 'woodchop', 'rotation'], 0.2], [['kickback', 'glute'], 0.1]].find(([w]) => has(...w));
  return t ? t[1] : iso ? 0.2 : 0.35;
}
/** First-time weight from body weight, by equipment and move, scaled by experience and goal. Body-weight exercises: 0 kg. */
export function startKg(e, bodyKg, exp, goal) {
  if (bodyKg <= 0 || bodyShare(e) != null || kindOf(e) === 'TIMED') return 0;
  const f = (exp === 'NEW' ? 0.8 : exp === 'SOME' ? 1 : 1.3) * (goal === 'LOSE_WEIGHT' || goal === 'HEALTH' ? 0.9 : 1);
  return Math.max(2.5, roundW(bodyKg * startRatio(e) * f));
}
/** A step for [e]: last time's progression, else a start weight. Sets are {r, kg, d, w}. */
export function stepFor(e, goal, exp, workouts, feel, bodyKg) {
  const sc = scheme(e, goal, exp, feel), last = lastSets(workouts, e.id);
  const sug = last ? suggestion(last, sc.lo, sc.hi, sc.timed, increment(e)) : { r: sc.lo, kg: startKg(e, bodyKg, exp, goal) };
  return { ex: e.id, lo: sc.lo, hi: sc.hi, rest: sc.rest, timed: sc.timed, group: null, kind: 'main', sets: Array.from({ length: sc.sets }, () => ({ r: sug.r, kg: sug.kg, d: false, w: false })), pSets: [], together: null };
}
function exerciseRuns(workouts) {
  const out = {};
  for (const w of workouts.filter((x) => x.end != null).sort((a, b) => a.start - b.start)) for (const st of w.steps || []) {
    const r = out[st.ex]; out[st.ex] = r && w.start - r[1] <= 21 * DAY ? [r[0], w.start] : [w.start, w.start];
  }
  return out;
}
function rng(seed) { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/**
 * A workout plan: {steps, focus, why: plan|rested|chosen, minutes, week: {muscle: [sets after, target]}, deload}.
 * [req]: {place, minutes, focus (AUTO or a FOCUS key), feel, avoid: [], days}.
 */
export function generate(db, req, goal, exp, workouts, favs = [], now = Date.now(), seed = now) {
  const rnd = rng(seed), byId = Object.fromEntries(db.map((e) => [e.id, e])), rec = recovery(workouts, byId, now), weekly = setsIn(workouts, byId, mondayOf(now));
  const ready = (ms) => ms.reduce((a, m) => a + (rec[m]?.ready ?? 1), 0) / ms.length;
  let f, why;
  if (req.focus === 'AUTO') {
    const split = SPLIT(req.days), last = workouts.filter((w) => w.focus && w.end != null).sort((a, b) => b.start - a.start)[0]?.focus, planned = split[(split.indexOf(last) + 1) % split.length];
    if (FOCUS[planned].every((m) => (rec[m]?.ready ?? 1) >= 0.5)) { f = planned; why = 'plan'; } else { f = Object.keys(FOCUS).sort((a, b) => ready(FOCUS[b]) - ready(FOCUS[a]))[0]; why = 'rested'; }
  } else { f = req.focus; why = 'chosen'; }
  const wanted = [...FOCUS[f]].sort((a, b) => (rec[b]?.ready ?? 1) - (rec[a]?.ready ?? 1) || (weekly[a] || 0) - (weekly[b] || 0));
  const target = weeklyTarget(exp), fresh = wanted.filter((m) => (rec[m]?.ready ?? 1) >= 0.5 && (weekly[m] || 0) < WEEKLY_CAP), muscles = fresh.length < 2 ? wanted : fresh;
  const deload = exp !== 'NEW' && isDeloadWeek(workouts, now);
  const allowed = usable(db, PLACES[req.place] || null).filter((e) => levelOk(e.level, exp) && (exp === 'EXPERIENCED' || !HARD_CATS.has(e.cat)) && e.mu.length && !(req.avoid || []).some((a) => loads(e, a)));
  const rest = Math.floor(90 * (goal === 'MUSCLE' ? 1 : goal === 'DISCIPLINE' ? 0.85 : 0.75)), perEx = 3 * (0.75 + rest / 60) + 1, warm = req.minutes <= 30 ? 5 : 8;
  const n = Math.min(10, Math.max(2, Math.floor((req.minutes - warm) / perEx)));
  const runs = exerciseRuns(workouts);
  const score = (e, later) => {
    let sc = rnd() * 0.6; if (favs.includes(e.id)) sc += 1;
    const r = runs[e.id]; if (r) { const recent = now - r[1] < 14 * DAY; if (recent && now - r[0] < 35 * DAY) sc += 0.8; else if (recent) sc -= 1.2; }
    if (e.img.length) sc += 0.2; if (later && ['machine', 'cable', 'dumbbell'].includes(e.eq)) sc += 0.2;
    return sc;
  };
  const picks = []; let i = 0;
  while (picks.length < n && i < n * 4) {
    const m = muscles[i % muscles.length], c = allowed.filter((e) => e.mu.includes(m) && !picks.includes(e));
    const comp = c.filter((e) => e.mech === 'compound'), pool = i < muscles.length && comp.length ? comp : c;
    if (pool.length) picks.push(pool.map((e) => [e, score(e, i >= muscles.length)]).sort((a, b) => b[1] - a[1])[0][0]);
    i++;
  }
  const order = ['BIG', 'MULTI', 'ISO', 'CORE', 'TIMED'];
  let main = picks.sort((a, b) => order.indexOf(kindOf(a)) - order.indexOf(kindOf(b))).map((e) => stepFor(e, goal, exp, workouts, req.feel, req.bodyKg || 0));
  const doneWeek = workouts.filter((w) => w.end != null && w.start >= mondayOf(now) && (w.steps || []).some(working)).length, daysLeft = Math.max(1, (req.days || 3) - doneWeek);
  main = main.map((st) => {
    const m = byId[st.ex]?.mu[0], have = weekly[m] || 0;
    const add = st.timed ? 0 : have >= WEEKLY_CAP - 4 ? -1 : exp !== 'NEW' && (target - have) / daysLeft >= 6 ? 1 : 0;
    return { ...st, sets: Array.from({ length: Math.min(5, Math.max(2, st.sets.length + add)) }, () => ({ ...st.sets[0] })) };
  });
  if (deload) main = main.map((st) => ({ ...st, sets: Array.from({ length: Math.max(2, Math.floor(st.sets.length * 0.6)) }, () => ({ ...st.sets[0], kg: st.sets[0].kg > 0 ? roundW(st.sets[0].kg * 0.9) : 0 })) }));
  // Ramp-up sets before the first big lift: 50% × 8 and 75% × 4.
  const fb = main.findIndex((st) => ['BIG', 'MULTI'].includes(kindOf(byId[st.ex])) && !st.timed && st.sets[0].kg > 0);
  if (fb >= 0) { const kg = main[fb].sets[0].kg; main[fb] = { ...main[fb], sets: [{ r: 8, kg: roundW(kg * 0.5), d: false, w: true }, { r: 4, kg: roundW(kg * 0.75), d: false, w: true }, ...main[fb].sets] }; }
  // A treadmill walk to warm up where there is one.
  const walk = req.place === 'gym' && db.find((e) => e.en === 'Walking, Treadmill');
  const steps = walk ? [{ ex: walk.id, lo: warm * 60, hi: warm * 60, rest: 0, timed: true, group: null, kind: 'warmup', sets: [{ r: warm * 60, kg: 0, d: false, w: false }], pSets: [], together: null }, ...main] : main;
  const after = { ...weekly };
  for (const st of main) { const e = byId[st.ex], k = st.sets.filter((x) => !x.w).length; for (const m of e.mu) after[m] = (after[m] || 0) + k; for (const m of e.sec) after[m] = (after[m] || 0) + k / 2; }
  const shown = [...new Set(main.map((st) => byId[st.ex].mu[0]))];
  return { steps, focus: f, why, minutes: estimateMin(steps), week: Object.fromEntries(shown.map((m) => [m, [after[m] || 0, target]])), deload };
}
export function estimateMin(steps) {
  let sec = 0; for (const st of steps) sec += 60 + st.sets.reduce((a, x) => a + (st.timed ? x.r : 40) + st.rest, 0);
  return Math.ceil(sec / 60);
}
/** Records: the best set (kg, then reps) of each exercise, with when. */
export function records(workouts) {
  const best = {};
  for (const w of workouts.filter((x) => x.end != null)) for (const st of w.steps || []) for (const x of st.sets || []) if (x.d && !x.w && (x.kg > 0 || x.r > 0)) {
    const b = best[st.ex]; if (!b || x.kg > b.set.kg || (x.kg === b.set.kg && x.r > b.set.r)) best[st.ex] = { set: x, at: w.end };
  }
  return best;
}
export const isCounting = counts;
