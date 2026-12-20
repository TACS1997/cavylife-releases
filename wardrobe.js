// Wardrobe, carrots and badges: the same rules as Wardrobe.kt, and the drawings of CavyOutfit.kt redrawn as SVG.
// Everything is drawn in the Android 0..1 box: head top ≈ y 0.22, eyes at (0.37 / 0.63, 0.50), mouth ≈ 0.62–0.72, feet ≈ 0.9.
import * as L from './logic.js';

// ---------------- rules ----------------
const I = (id, slot, price = 0, badge = null) => ({ id, slot, price, badge });
export const ITEMS = [
  I('party_hat', 'HAT', 0, 'first_fast'), I('beanie', 'HAT', 40), I('chef_hat', 'HAT', 50), I('flower_crown', 'HAT', 70), I('cowboy_hat', 'HAT', 90), I('witch_hat', 'HAT', 110), I('crown', 'HAT', 0, 'streak_30'),
  I('glasses', 'FACE', 30), I('sunglasses', 'FACE', 60), I('monocle', 'FACE', 90), I('star_glasses', 'FACE', 0, 'fasts_50'),
  I('bow_tie', 'NECK', 30), I('scarf', 'NECK', 45), I('bandana', 'NECK', 55), I('pearls', 'NECK', 100), I('medal', 'NECK', 0, 'workouts_25'),
  I('meadow', 'BG', 60), I('kitchen', 'BG', 90), I('beach', 'BG', 120), I('space', 'BG', 150), I('hay_house', 'BG', 0, 'water_30'),
  I('ball', 'TOY', 30), I('carrot_pillow', 'TOY', 50), I('tunnel', 'TOY', 80), I('bird', 'TOY', 0, 'steps_30'),
  I('santa_hat', 'HAT', 80), I('antlers', 'HAT', 70), I('pumpkin_hat', 'HAT', 70), I('bunny_ears', 'HAT', 60), I('snow', 'BG', 100), I('autumn', 'BG', 100),
  I('cap', 'HAT', 40), I('sweatband', 'HAT', 35), I('whistle', 'NECK', 40), I('dumbbell', 'TOY', 60), I('gym', 'BG', 110), I('stopwatch', 'TOY', 0, 'early_bird'),
  I('strawberry_hat', 'HAT', 60), I('lettuce_scarf', 'NECK', 45), I('bell_collar', 'NECK', 50), I('cucumber', 'TOY', 40), I('flower_field', 'BG', 0, 'sleep_30'), I('rainbow_glasses', 'FACE', 70),
  I('top_hat', 'HAT', 0, 'hours_1000'), I('ear_bow', 'HAT', 55), I('heart_glasses', 'FACE', 60), I('gold_chain', 'NECK', 0, 'fasts_100'), I('castle', 'BG', 0, 'streak_100'), I('teddy', 'TOY', 0, 'pokes_100'),
];
export const SLOTS = ['HAT', 'FACE', 'NECK', 'BG', 'TOY'];
export const LEVEL_ITEMS = { witch_hat: 5, monocle: 10, pearls: 15, space: 20 };
export const TINTABLE = new Set(['party_hat', 'beanie', 'cowboy_hat', 'witch_hat', 'santa_hat', 'cap', 'sweatband', 'top_hat', 'ear_bow', 'glasses', 'sunglasses', 'bow_tie', 'scarf', 'bandana', 'bell_collar']);
export const SWATCHES = [0xFFE8505B, 0xFFF28C28, 0xFFFFC93C, 0xFF6BC57A, 0xFF3CBFA8, 0xFF4DA8E8, 0xFF3D5AB8, 0xFFA48BD8, 0xFFF27BA8, 0xFF9C6B3F, 0xFF2B2118, 0xFFF4F1EA];

const B = (id, emoji, target, value, secret = false) => ({ id, emoji, target, value, secret });
export const BADGES = [
  B('first_fast', '🎉', 1, 'goalFasts'), B('fasts_10', '⏳', 10, 'goalFasts'), B('fasts_50', '🌟', 50, 'goalFasts'),
  B('streak_3', '🔥', 3, 'bestStreak'), B('streak_7', '🔥', 7, 'bestStreak'), B('streak_30', '👑', 30, 'bestStreak'),
  B('hours_100', '💯', 100, 'fastHours'), B('hours_500', '🏔️', 500, 'fastHours'),
  B('first_workout', '🏋️', 1, 'workouts'), B('workouts_10', '💪', 10, 'workouts'), B('workouts_25', '🏅', 25, 'workouts'), B('workouts_100', '🦾', 100, 'workouts'),
  B('first_pr', '🏆', 1, 'prs'), B('prs_10', '🏆', 10, 'prs'), B('water_7', '💧', 7, 'waterDays'), B('water_30', '🌊', 30, 'waterDays'),
  B('steps_7', '👟', 7, 'stepDays'), B('steps_30', '🐦', 30, 'stepDays'), B('weigh_10', '⚖️', 10, 'weighIns'),
  B('fasts_100', '💎', 100, 'goalFasts'), B('fasts_250', '🏛️', 250, 'goalFasts'), B('hours_1000', '🕰️', 1000, 'fastHours'),
  B('streak_60', '☄️', 60, 'bestStreak'), B('streak_100', '🏰', 100, 'bestStreak'), B('workouts_250', '🏟️', 250, 'workouts'),
  B('water_100', '🐳', 100, 'waterDays'), B('steps_100', '🗺️', 100, 'stepDays'), B('sleep_7', '😴', 7, 'sleepNights'), B('sleep_30', '🌙', 30, 'sleepNights'),
  B('lost_1', '🪶', 1, 'lostKg'), B('lost_5', '🎈', 5, 'lostKg'), B('lost_10', '🦋', 10, 'lostKg'), B('meals_50', '🥗', 50, 'meals'),
  B('fast_24', '🌅', 24, 'longestFastH'), B('fast_36', '🌄', 36, 'longestFastH'), B('early_bird', '🐓', 1, 'earlyWorkouts'),
  B('pokes_100', '👉', 100, 'pokes', true), B('opens_30', '📅', 30, 'openDays', true), B('tried_10', '👗', 10, 'tried', true), B('vip', '⭐', 1, 'vip', true),
  B('shares_5', '📣', 5, 'shares', true), B('meds_7', '💊', 7, 'medStreak'), B('couples_1', '💞', 1, 'couples'), B('couples_10', '💑', 10, 'couples'),
  B('couple_weeks_4', '🗓️', 4, 'coupleWeeks'), B('stairs_100', '🪜', 100, 'flights'), B('stairs_1000', '🏙️', 1000, 'flights'),
];

/** Which "goal_*" sentence describes a badge (like badgeGoal in WardrobeScreen.kt). */
export function badgeGoalKey(b, reveal) {
  const id = b.id;
  if (b.secret && !reveal) return { pokes_100: 'hint_pokes', opens_30: 'hint_opens', tried_10: 'hint_tried', vip: 'hint_vip' }[id] || 'hint_shares';
  const exact = { pokes_100: 'goal_pokes', opens_30: 'goal_opens', tried_10: 'goal_tried', vip: 'goal_vip', shares_5: 'goal_shares', early_bird: 'goal_early', first_fast: 'goal_fasts', first_workout: 'goal_workouts', first_pr: 'goal_prs' }[id];
  if (exact) return exact;
  const pre = [['couples_', 'goal_couples'], ['couple_weeks', 'goal_couple_weeks'], ['stairs_', 'goal_stairs'], ['sleep_', 'goal_sleep'], ['lost_', 'goal_lost'], ['meals_', 'goal_meals'],
    ['fasts_', 'goal_fasts'], ['fast_', 'goal_long'], ['streak_', 'goal_streak'], ['hours_', 'goal_hours'], ['workouts_', 'goal_workouts'], ['prs_', 'goal_prs'], ['water_', 'goal_water'], ['steps_', 'goal_steps'], ['meds_', 'goal_meds']];
  return pre.find(([p]) => id.startsWith(p))?.[1] || 'goal_weigh';
}

const goalFast = (f) => f.end != null && L.reachedGoal(f);
const counts = (w) => w.end != null && w.activity !== 'STAIRS';
function waterDays(s) {
  const target = L.waterTarget(s), days = {};
  for (const d of s.drinks) days[L.dayKey(d.at)] = (days[L.dayKey(d.at)] || 0) + d.ml;
  return Object.values(days).filter((v) => v >= target).length;
}
function prCount(s) {
  let n = 0; const best = {};
  for (const w of s.workouts.filter((x) => x.end != null).sort((a, b) => a.start - b.start)) for (const st of (w.steps || []).filter((x) => (x.kind || 'main') === 'main')) {
    const top = (st.sets || []).filter((x) => x.d && !x.w).sort((a, b) => b.kg - a.kg || b.r - a.r)[0]; if (!top) continue;
    const b = best[st.ex], better = b && (top.kg > b.kg || top.kg === b.kg && top.r > b.r);
    if (better) n++;
    if (!b || better) best[st.ex] = top;
  }
  return n;
}
function bestStreak(s) {
  const days = [...new Set(s.fasts.filter(goalFast).map((f) => L.dayKey(f.end)))].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) { const p = prev && new Date(prev + 'T12:00'); if (p) p.setDate(p.getDate() + 1); run = p && L.dayKey(p.getTime()) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return best;
}
/** Sleeps from the Android app (kept in backups): pieces < 2 h apart are one night; nights of 7 h or more. */
function goodNights(s) {
  const sl = (s.sleeps || []).map((x) => ({ a: x[0], b: x[1] })).sort((x, y) => x.a - y.a), nights = [];
  for (const x of sl) { const last = nights.at(-1); if (last && x.a - last.b < 2 * L.HOUR) { last.min += (x.b - x.a) / L.MIN; last.b = x.b; } else nights.push({ b: x.b, min: (x.b - x.a) / L.MIN }); }
  const byDay = {}; for (const n of nights) byDay[L.dayKey(n.b)] = (byDay[L.dayKey(n.b)] || 0) + n.min;
  return Object.values(byDay).filter((m) => m >= 420).length;
}

export function stats(s) {
  const done = s.fasts.filter((f) => f.end != null), w = [...s.weights].sort((a, b) => a.at - b.at), st = s.settings;
  return {
    goalFasts: s.fasts.filter(goalFast).length, bestStreak: bestStreak(s), fastHours: Math.floor(done.reduce((a, f) => a + f.end - f.start, 0) / L.HOUR),
    workouts: s.workouts.filter(counts).length, prs: prCount(s), waterDays: waterDays(s),
    stepDays: Object.values(s.stepCounts || {}).filter((n) => n >= (st.stepGoal || 8000)).length, weighIns: s.weights.length,
    sleepNights: goodNights(s), lostKg: w.length ? Math.floor(w[0].kg - Math.min(...w.map((x) => x.kg))) : 0, meals: s.meals.length,
    longestFastH: Math.floor(Math.max(0, ...done.map((f) => f.end - f.start)) / L.HOUR),
    earlyWorkouts: s.workouts.filter((x) => counts(x) && new Date(x.end).getHours() < 8).length,
    couples: s.workouts.filter((x) => x.end != null && x.partner != null).length, coupleWeeks: 0,
    flights: s.workouts.filter((x) => x.activity === 'STAIRS' && x.end != null).reduce((a, x) => a + (x.flights || 0), 0),
    pokes: st.pokes || 0, openDays: st.openDays || 0, tried: (st.tried || []).length, vip: st.vip ? 1 : 0, shares: st.shares || 0, medStreak: 0,
  };
}
/** Earned now, plus any the Android app already dated (some need data the web can't measure: steps, medicines, couples). */
export const earnedBadges = (s, st = stats(s)) => new Set([...BADGES.filter((b) => st[b.value] >= b.target).map((b) => b.id), ...Object.keys(s.badgeDates || {})]);

/** Every carrot earned, from history (like coinLedger): [at, n, kind]. */
export function coinLedger(s, now = Date.now()) {
  const out = [], goal = s.fasts.filter(goalFast).sort((a, b) => a.end - b.end), st = s.settings;
  goal.forEach((f, i) => {
    out.push([f.end, 10, 'fast']);
    const prev = goal[i - 1];
    if (prev) { const d = new Date(L.startOfDay(f.end)); d.setDate(d.getDate() - 1); if (L.startOfDay(prev.end) >= d.getTime()) out.push([f.end, 5, 'streak']); }
  });
  for (const w of s.workouts) if (counts(w)) out.push([w.end, 8, 'workout']);
  const stairs = {}; for (const w of s.workouts.filter((x) => x.activity === 'STAIRS')) (stairs[L.dayKey(w.start)] ||= []).push(w);
  for (const d of Object.values(stairs)) { let sum = 0; const hit = d.sort((a, b) => a.start - b.start).find((w) => (sum += w.flights || 0) >= (st.stairsGoal || 10)); if (hit) out.push([hit.end ?? hit.start, 3, 'stairs']); }
  for (const w of s.workouts) if (w.end != null && w.partner != null) out.push([w.end, 5, 'couples']);
  const target = L.waterTarget(s), days = {};
  for (const d of s.drinks) (days[L.dayKey(d.at)] ||= []).push(d);
  for (const d of Object.values(days)) { let sum = 0; const hit = d.sort((a, b) => a.at - b.at).find((x) => (sum += x.ml) >= target); if (hit) out.push([hit.at, 3, 'water']); }
  for (const [d, n] of Object.entries(s.stepCounts || {})) if (n >= (st.stepGoal || 8000)) out.push([Math.min(new Date(d + 'T23:59:59').getTime(), now), 3, 'steps']);
  for (const w of s.weights) out.push([w.at, 1, 'weight']);
  for (const [d, n] of Object.entries(st.tama?.carrots || {})) if (n > 0) out.push([st.tama?.carrotAt?.[d] ?? new Date(d + 'T12:00').getTime(), n, 'games']);
  return out.sort((a, b) => b[0] - a[0]);
}
const swapped = (s) => new Set(Object.values(s.settings.levelSwaps || {}));
export const spendLedger = (s) => ITEMS.filter((i) => s.owned.includes(i.id) && i.price > 0 && !swapped(s).has(i.id)).map((i) => [s.boughtAt?.[i.id] || 0, -i.price, 'buy:' + i.id]);
export const coins = (s) => Math.max(0, coinLedger(s).reduce((a, e) => a + e[1], 0) + spendLedger(s).reduce((a, e) => a + e[1], 0));

export const unlocked = (s, item, earned, level) => !!s.settings.vip || s.owned.includes(item.id) || (item.badge && earned.has(item.badge)) || (LEVEL_ITEMS[item.id] != null && level >= LEVEL_ITEMS[item.id]);
export function buy(s, item, now = Date.now()) {
  if (item.price <= 0 || s.owned.includes(item.id) || coins(s) < item.price) return false;
  s.owned.push(item.id); (s.boughtAt ||= {})[item.id] = now; return true;
}
export function wearToggle(s, item) { if (s.wear[item.slot] === item.id) delete s.wear[item.slot]; else s.wear[item.slot] = item.id; }

/** Level gifts already bought with carrots: swap each for a free item of about the same price (like Levels.kt). */
export const swapsDue = (s, level) => Object.entries(LEVEL_ITEMS).filter(([id, at]) => level >= at && s.owned.includes(id) && !(s.settings.levelSwaps || {})[id]).map(([id]) => id);
export function swapChoices(s, id) {
  const p = ITEMS.find((i) => i.id === id)?.price; if (!p) return [];
  const free = ITEMS.filter((i) => i.price > 0 && !s.owned.includes(i.id) && !(i.id in LEVEL_ITEMS));
  const near = free.filter((i) => Math.abs(i.price - p) <= p * 0.3);
  return near.length ? near : free.sort((a, b) => Math.abs(a.price - p) - Math.abs(b.price - p)).slice(0, 3);
}
export function swapLevelItem(s, id, pick) { s.owned.push(pick); s.settings.levelSwaps = { ...(s.settings.levelSwaps || {}), [id]: pick }; }

// ---------------- drawing ----------------
/** An Android colour (0xAARRGGBB, maybe a negative Int from Kotlin) as CSS. */
export const css = (c) => { const v = c >>> 0, a = (v >>> 24) / 255; return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${+a.toFixed(3)})`; };
const shade = (c, f) => { const v = c >>> 0, ch = (x) => Math.min(255, Math.max(0, Math.floor(x * f))); return ((v & 0xff000000) | (ch((v >> 16) & 255) << 16) | (ch((v >> 8) & 255) << 8) | ch(v & 255)) >>> 0; };
const n = (x) => +x.toFixed(4);
const circ = (x, y, r, c) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${css(c)}"/>`;
const ring = (x, y, r, c, w) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${typeof c === 'string' ? c : css(c)}" stroke-width="${w}"/>`;
const ell = (l, t, r, b, c, extra = '') => `<ellipse cx="${n((l + r) / 2)}" cy="${n((t + b) / 2)}" rx="${n((r - l) / 2)}" ry="${n((b - t) / 2)}" fill="${css(c)}" ${extra}/>`;
const ellLine = (l, t, r, b, c, w) => `<ellipse cx="${n((l + r) / 2)}" cy="${n((t + b) / 2)}" rx="${n((r - l) / 2)}" ry="${n((b - t) / 2)}" fill="none" stroke="${css(c)}" stroke-width="${w}"/>`;
const rect = (l, t, r, b, c) => `<rect x="${n(l)}" y="${n(t)}" width="${n(r - l)}" height="${n(b - t)}" fill="${css(c)}"/>`;
const rrect = (l, t, r, b, rad, c) => `<rect x="${n(l)}" y="${n(t)}" width="${n(r - l)}" height="${n(b - t)}" rx="${rad}" fill="${css(c)}"/>`;
const path = (d, c) => `<path d="${d}" fill="${css(c)}"/>`;
const stroke = (d, c, w) => `<path d="${d}" fill="none" stroke="${css(c)}" stroke-width="${w}" stroke-linecap="round"/>`;
const line = (x1, y1, x2, y2, c, w) => stroke(`M${x1} ${y1}L${x2} ${y2}`, c, w);
/** Canvas drawArc: an [l,t,r,b] oval from [start]° for [sweep]° clockwise; [center] closes it through the middle. */
function arcD(l, t, r, b, start, sweep, center) {
  const cx = (l + r) / 2, cy = (t + b) / 2, rx = (r - l) / 2, ry = (b - t) / 2, rad = (a) => a * Math.PI / 180;
  const p = (a) => `${n(cx + rx * Math.cos(rad(a)))} ${n(cy + ry * Math.sin(rad(a)))}`;
  const arc = `A${n(rx)} ${n(ry)} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${sweep > 0 ? 1 : 0} ${p(start + sweep)}`;
  return center ? `M${n(cx)} ${n(cy)}L${p(start)}${arc}Z` : `M${p(start)}${arc}`;
}
const arcFill = (l, t, r, b, s, w, c) => path(arcD(l, t, r, b, s, w, true), c);
const arcLine = (l, t, r, b, s, w, c, sw) => stroke(arcD(l, t, r, b, s, w, false), c, sw);
function starD(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? r : r * 0.45; d += `${i ? 'L' : 'M'}${n(cx + rr * Math.cos(a))} ${n(cy - rr * Math.sin(a))}`; }
  return d + 'Z';
}
function flower(x, y, r, petal) {
  let o = ''; for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; o += circ(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.75, petal); }
  return o + circ(x, y, r * 0.6, 0xFFFFC93C);
}
const rot = (deg, x, y, inner) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`;
const W = 0xFFFFFFFF;

function background(id) {
  const full = (c) => rect(-0.1, -0.1, 1.1, 1.1, c);
  switch (id) {
    case 'meadow': return full(0xFFBFE3F5) + circ(0.16, 0.16, 0.09, 0xFFFFE07A) + ell(-0.3, 0.62, 0.7, 1.3, 0xFF8CCB6E) + ell(0.3, 0.66, 1.3, 1.3, 0xFF6BA368) + flower(0.12, 0.8, 0.022, 0xFFF2A0B0) + flower(0.9, 0.86, 0.022, W);
    case 'kitchen': {
      let o = full(0xFFFFF4E0); for (let y = 0; y < 0.75; y += 0.1) o += line(-0.1, n(y), 1.1, n(y), 0xFFE8D5B5, 0.006); for (let x = 0.05; x < 1; x += 0.1) o += line(n(x), -0.1, n(x), 0.75, 0xFFE8D5B5, 0.006);
      return o + rect(-0.1, 0.75, 1.1, 1.1, 0xFFB07A55) + rect(-0.1, 0.75, 1.1, 0.79, 0xFF8C5A3C) + rrect(0.08, 0.1, 0.26, 0.22, 0.03, 0xFFE8505B) + rect(0.02, 0.22, 0.34, 0.24, 0xFF8C5A3C);
    }
    case 'beach': return `<defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="0.6" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8FD3F5"/><stop offset="1" stop-color="#D8F1FB"/></linearGradient></defs><rect x="-0.1" y="-0.1" width="1.2" height="0.7" fill="url(#gb)"/>` +
      circ(0.82, 0.22, 0.08, 0xFFFFD36B) + rect(-0.1, 0.55, 1.1, 0.72, 0xFF4DA8E8) + line(0.1, 0.62, 0.25, 0.62, 0xCCFFFFFF, 0.01) + line(0.6, 0.66, 0.8, 0.66, 0xCCFFFFFF, 0.01) + ell(-0.3, 0.68, 1.3, 1.4, 0xFFF4DDA8);
    case 'space': return full(0xFF1B1F3B) + [[0.1, 0.2], [0.25, 0.08], [0.7, 0.15], [0.9, 0.4], [0.08, 0.55], [0.92, 0.75], [0.4, 0.05]].map(([x, y]) => circ(x, y, 0.008, W)).join('') +
      path(starD(0.16, 0.36, 0.03), 0xFFFFC93C) + circ(0.8, 0.18, 0.07, 0xFFA48BD8) + ellLine(0.68, 0.15, 0.92, 0.21, 0xFFFFD36B, 0.012) + ell(-0.2, 0.82, 1.2, 1.3, 0xFF5A5F7A);
    case 'hay_house': {
      let o = full(0xFFF6E7C8) + path('M0.05 0.85L0.05 0.35L0.5 0.02L0.95 0.35L0.95 0.85Z', 0xFFC99A6B) + path('M0 0.38L0.5 0L1 0.38L0.95 0.42L0.5 0.07L0.05 0.42Z', 0xFF8C5A3C) +
        arcFill(0.25, 0.3, 0.75, 0.95, 180, 180, 0xFF5E3A26) + rect(0.25, 0.62, 0.75, 0.85, 0xFF5E3A26) + ell(-0.2, 0.8, 1.2, 1.2, 0xFFE8C468);
      for (let i = 0; i < 12; i++) o += line(n(i * 0.09), 0.84, n(i * 0.09 + 0.04), 0.8, 0xFFC9A040, 0.008);
      return o;
    }
    case 'snow': return full(0xFFCFE6F5) + ell(-0.3, 0.66, 0.7, 1.3, W) + ell(0.3, 0.7, 1.3, 1.3, W) + circ(0.86, 0.62, 0.06, W) + circ(0.86, 0.51, 0.045, W) +
      path('M0.86 0.51L0.92 0.52L0.86 0.53Z', 0xFFF28C28) + circ(0.85, 0.495, 0.006, 0xFF2B2118) + [[0.1, 0.15], [0.3, 0.08], [0.62, 0.12], [0.85, 0.25], [0.18, 0.4], [0.72, 0.36], [0.05, 0.6]].map(([x, y]) => circ(x, y, 0.012, W)).join('');
    case 'autumn': return full(0xFFFCE7C8) + rect(0.8, 0.2, 0.86, 0.8, 0xFF8C5A3C) + circ(0.83, 0.2, 0.16, 0xFFE8893A) + circ(0.92, 0.3, 0.1, 0xFFD9542B) + ell(-0.3, 0.74, 1.3, 1.4, 0xFFC9A06B) +
      [[0.1, 0.2], [0.25, 0.45], [0.6, 0.1], [0.15, 0.85], [0.7, 0.9], [0.45, 0.3]].map(([x, y], i) => rot(i * 50, x, y, ell(x - 0.03, y - 0.015, x + 0.03, y + 0.015, i % 2 ? 0xFFE8B23C : 0xFFD9542B))).join('');
    case 'gym': return full(0xFFE3E6EA) + rect(0.06, 0.22, 0.94, 0.25, 0xFF5A5F7A) + [0.14, 0.32, 0.68, 0.86].map((x) => rect(x - 0.05, 0.18, x + 0.05, 0.2, 0xFF5A5F7A) + rrect(x - 0.06, 0.15, x - 0.035, 0.23, 0.01, 0xFF5A5F7A) + rrect(x + 0.035, 0.15, x + 0.06, 0.23, 0.01, 0xFF5A5F7A)).join('') +
      rect(-0.1, 0.78, 1.1, 1.1, 0xFFE8505B) + rect(-0.1, 0.78, 1.1, 0.8, 0xFFB8323C);
    case 'flower_field': {
      let o = full(0xFFD8F1FB) + rect(-0.1, 0.55, 1.1, 1.1, 0xFF9BD27E), i = 0; const cols = [0xFFF2A0B0, W, 0xFFA48BD8, 0xFFFFC93C, 0xFFE8505B];
      for (const y of [0.6, 0.7, 0.82, 0.94]) { for (let x = i % 2 === 0 ? 0.04 : 0.1; x < 1; x += 0.14) { o += flower(x, y, 0.016 + 0.004 * (y - 0.6) * 10, cols[i % 5]); i++; } }
      return o;
    }
    case 'castle': return full(0xFFBFE3F5) + rect(0.12, 0.3, 0.88, 0.8, 0xFFB8B4C8) + [0.05, 0.8].map((x) => rect(x, 0.14, x + 0.15, 0.8, 0xFFB8B4C8)).join('') + [0.12, 0.24, 0.36, 0.48, 0.6, 0.72].map((x) => rect(x, 0.25, x + 0.06, 0.3, 0xFFB8B4C8)).join('') +
      path('M0.03 0.15L0.125 0L0.22 0.15Z', 0xFF8E8AA6) + path('M0.78 0.15L0.875 0L0.97 0.15Z', 0xFF8E8AA6) + rect(0.125, -0.06, 0.18, -0.02, 0xFFE8505B) + rect(0.875, -0.06, 0.93, -0.02, 0xFFE8505B) + ell(-0.3, 0.76, 1.3, 1.4, 0xFF8CCB6E);
  }
  return '';
}

function hat(id, tint) {
  const t = (d) => tint ?? d, dk = (d) => (tint != null ? shade(tint, 0.75) : d);
  switch (id) {
    case 'party_hat': return `<clipPath id="ph"><path d="M0.37 0.27L0.63 0.27L0.5 0Z"/></clipPath>` + path('M0.37 0.27L0.63 0.27L0.5 0Z', t(0xFFA48BD8)) + `<g clip-path="url(#ph)">${[0.07, 0.15, 0.23].map((y) => rect(0.3, y, 0.7, y + 0.035, 0xFFFFC93C)).join('')}</g>` + circ(0.5, 0, 0.03, 0xFFE8505B);
    case 'beanie': return arcFill(0.31, 0.1, 0.69, 0.44, 180, 180, t(0xFF4DA8E8)) + rrect(0.3, 0.24, 0.7, 0.3, 0.03, dk(0xFF2F7FB8)) + circ(0.5, 0.1, 0.035, W);
    case 'chef_hat': return circ(0.42, 0.13, 0.065, W) + circ(0.58, 0.13, 0.065, W) + circ(0.5, 0.09, 0.075, W) + rrect(0.38, 0.13, 0.62, 0.28, 0.02, W) + line(0.38, 0.24, 0.62, 0.24, 0x33000000, 0.006);
    case 'flower_crown': { const cols = [0xFFF2A0B0, W, 0xFFA48BD8, 0xFFFFC93C, 0xFFF2A0B0]; return arcLine(0.3, 0.18, 0.7, 0.38, 195, 150, 0xFF6BA368, 0.014) + [0.32, 0.41, 0.5, 0.59, 0.68].map((x, i) => flower(x, i === 2 ? 0.17 : i % 4 === 0 ? 0.235 : 0.19, 0.022, cols[i])).join(''); }
    case 'cowboy_hat': return path('M0.385 0.255L0.395 0.125Q0.4 0.075 0.45 0.08Q0.5 0.105 0.55 0.08Q0.6 0.075 0.605 0.125L0.615 0.255Z', t(0xFFB07A48)) + path('M0.47 0.095Q0.5 0.11 0.53 0.095L0.52 0.17Q0.5 0.18 0.48 0.17Z', 0x22000000) +
      rect(0.388, 0.195, 0.612, 0.228, 0xFF4A2E1E) + path('M0.25 0.175Q0.29 0.245 0.5 0.25Q0.71 0.245 0.75 0.175Q0.76 0.255 0.66 0.28Q0.5 0.3 0.34 0.28Q0.24 0.255 0.25 0.175Z', dk(0xFF9C6B3F)) + stroke('M0.29 0.215Q0.5 0.27 0.71 0.215', 0x33000000, 0.006);
    case 'witch_hat': return path('M0.38 0.26L0.62 0.26Q0.58 0.1 0.66 -0.02Q0.48 0.08 0.38 0.26Z', t(0xFF5B3F8C)) + ell(0.24, 0.23, 0.76, 0.3, t(0xFF5B3F8C)) + rect(0.4, 0.215, 0.6, 0.245, 0xFFFFC93C) + path(starD(0.52, 0.14, 0.025), 0xFFFFC93C);
    case 'crown': return path('M0.36 0.28L0.36 0.12L0.43 0.19L0.5 0.08L0.57 0.19L0.64 0.12L0.64 0.28Z', 0xFFFFC93C) + circ(0.5, 0.22, 0.02, 0xFFE8505B) + circ(0.41, 0.235, 0.014, 0xFF4DA8E8) + circ(0.59, 0.235, 0.014, 0xFF4DA8E8) + rect(0.36, 0.255, 0.64, 0.265, 0x88FFFFFF);
    case 'santa_hat': return path('M0.34 0.26Q0.42 0.02 0.7 0.08Q0.6 0.12 0.66 0.26Z', t(0xFFE8505B)) + rrect(0.31, 0.22, 0.69, 0.29, 0.035, W) + circ(0.71, 0.09, 0.035, W);
    case 'antlers': return [-1, 1].map((d) => { const x = 0.5 + 0.12 * d; return stroke(`M${n(x)} 0.25Q${n(x + 0.02 * d)} 0.12 ${n(x + 0.1 * d)} 0.04`, 0xFF8C5A3C, 0.022) + line(n(x + 0.03 * d), 0.15, n(x + 0.1 * d), 0.13, 0xFF8C5A3C, 0.022) + line(n(x + 0.01 * d), 0.2, n(x - 0.04 * d), 0.12, 0xFF8C5A3C, 0.022); }).join('') +
      ell(0.4, 0.235, 0.47, 0.265, 0xFF6BA368) + ell(0.53, 0.235, 0.6, 0.265, 0xFF6BA368) + circ(0.5, 0.25, 0.018, 0xFFE8505B);
    case 'pumpkin_hat': return ell(0.33, 0.08, 0.67, 0.29, 0xFFF28C28) + ellLine(0.41, 0.08, 0.59, 0.29, 0xFFD9701C, 0.008) + line(0.5, 0.09, 0.5, 0.28, 0xFFD9701C, 0.008) + rrect(0.485, 0.03, 0.515, 0.1, 0.01, 0xFF6BA368) + arcLine(0.5, 0.02, 0.58, 0.08, 180, 160, 0xFF6BA368, 0.008);
    case 'bunny_ears': return arcLine(0.3, 0.16, 0.7, 0.4, 200, 140, 0xFFF2A0B0, 0.016) + [[0.42, -10], [0.58, 10]].map(([x, r]) => rot(r, x, 0.2, ell(x - 0.045, -0.08, x + 0.045, 0.22, W) + ell(x - 0.022, -0.04, x + 0.022, 0.18, 0xFFF2A0B0))).join('');
    case 'cap': return arcFill(0.32, 0.1, 0.68, 0.4, 180, 180, t(0xFF4DA8E8)) + ell(0.3, 0.225, 0.7, 0.29, dk(0xFF2F7FB8)) + circ(0.5, 0.11, 0.014, W) + line(0.5, 0.12, 0.5, 0.25, 0x55FFFFFF, 0.006);
    case 'sweatband': return rrect(0.2, 0.29, 0.8, 0.345, 0.03, t(0xFF3CBFA8)) + rect(0.21, 0.31, 0.79, 0.322, 0xCCFFFFFF);
    case 'strawberry_hat': return path('M0.34 0.24Q0.5 0.32 0.66 0.24Q0.62 0.02 0.5 0.02Q0.38 0.02 0.34 0.24Z', 0xFFE8505B) + [[0.42, 0.1], [0.5, 0.15], [0.58, 0.1], [0.4, 0.2], [0.5, 0.24], [0.6, 0.2], [0.47, 0.06]].map(([x, y]) => ell(x - 0.006, y - 0.009, x + 0.006, y + 0.009, 0xFFFFE07A)).join('') +
      [-40, 0, 40].map((a) => rot(a, 0.5, 0.03, ell(0.48, -0.04, 0.52, 0.04, 0xFF6BA368))).join('');
    case 'top_hat': return rect(0.39, 0.02, 0.61, 0.25, 0xFF2B2118) + ell(0.28, 0.22, 0.72, 0.29, 0xFF2B2118) + rect(0.39, 0.18, 0.61, 0.215, t(0xFFE8505B)) + rect(0.41, 0.04, 0.44, 0.17, 0x33FFFFFF);
    case 'ear_bow': return path('M0.72 0.22L0.63 0.16L0.64 0.28Z', t(0xFFF27BA8)) + path('M0.72 0.22L0.81 0.16L0.8 0.28Z', t(0xFFF27BA8)) + circ(0.72, 0.22, 0.022, dk(0xFFD9558A));
  }
  return '';
}

function face(id, tint) {
  const t = (d) => tint ?? d;
  switch (id) {
    case 'glasses': return ring(0.37, 0.5, 0.06, t(0xFF3A3330), 0.012) + ring(0.63, 0.5, 0.06, t(0xFF3A3330), 0.012) + arcLine(0.43, 0.47, 0.57, 0.53, 200, 140, t(0xFF3A3330), 0.012) + line(0.31, 0.49, 0.22, 0.46, t(0xFF3A3330), 0.012) + line(0.69, 0.49, 0.78, 0.46, t(0xFF3A3330), 0.012);
    case 'sunglasses': return rrect(0.29, 0.45, 0.46, 0.55, 0.04, t(0xFF2B2118)) + rrect(0.54, 0.45, 0.71, 0.55, 0.04, t(0xFF2B2118)) + line(0.46, 0.48, 0.54, 0.48, t(0xFF2B2118), 0.014) + line(0.29, 0.48, 0.21, 0.45, t(0xFF2B2118), 0.014) + line(0.71, 0.48, 0.79, 0.45, t(0xFF2B2118), 0.014) +
      ell(0.31, 0.465, 0.36, 0.49, 0x66FFFFFF) + ell(0.56, 0.465, 0.61, 0.49, 0x66FFFFFF);
    case 'monocle': return ring(0.63, 0.5, 0.065, 0xFFFFC93C, 0.012) + circ(0.63, 0.5, 0.06, 0x33BFE3F5) + stroke('M0.67 0.555Q0.7 0.7 0.62 0.78', 0xFFFFC93C, 0.005);
    case 'star_glasses': return path(starD(0.37, 0.5, 0.085), 0xFFF2A0B0) + path(starD(0.63, 0.5, 0.085), 0xFFF2A0B0) + circ(0.35, 0.48, 0.015, 0x88FFFFFF) + circ(0.61, 0.48, 0.015, 0x88FFFFFF) + line(0.45, 0.5, 0.55, 0.5, 0xFFE8505B, 0.01);
    case 'rainbow_glasses': return `<defs><linearGradient id="rg" x1="0.28" x2="0.72" y1="0" y2="0" gradientUnits="userSpaceOnUse">${['#E8505B', '#F28C28', '#FFC93C', '#6BC57A', '#4DA8E8', '#A48BD8'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` +
      ring(0.37, 0.5, 0.062, 'url(#rg)', 0.016) + ring(0.63, 0.5, 0.062, 'url(#rg)', 0.016) + `<path d="M0.43 0.49L0.57 0.49" stroke="url(#rg)" stroke-width="0.016" stroke-linecap="round"/>` + circ(0.37, 0.5, 0.055, 0x22FFFFFF) + circ(0.63, 0.5, 0.055, 0x22FFFFFF);
    case 'heart_glasses': return [0.37, 0.63].map((x) => path(`M${x} 0.565C${n(x - 0.11)} 0.5 ${n(x - 0.06)} 0.42 ${x} 0.465C${n(x + 0.06)} 0.42 ${n(x + 0.11)} 0.5 ${x} 0.565Z`, 0xFFE8505B) + circ(x - 0.03, 0.475, 0.012, 0x66FFFFFF)).join('') + line(0.45, 0.48, 0.55, 0.48, 0xFFB8323C, 0.01);
  }
  return '';
}

function neck(id, tint) {
  const t = (d) => tint ?? d, dk = (d) => (tint != null ? shade(tint, 0.75) : d);
  const around = (k, a0, step, rx, ry, cy, fn) => [...Array(k)].map((_, i) => { const a = (a0 + i * step) * Math.PI / 180; return fn(0.5 - rx * Math.cos(a), cy + ry * Math.sin(a)); }).join('');
  switch (id) {
    case 'bow_tie': return path('M0.5 0.775L0.4 0.735L0.4 0.815Z', t(0xFFE8505B)) + path('M0.5 0.775L0.6 0.735L0.6 0.815Z', t(0xFFE8505B)) + circ(0.5, 0.775, 0.02, dk(0xFFB8323C));
    case 'scarf': return rrect(0.27, 0.735, 0.73, 0.8, 0.03, t(0xFFE8505B)) + rrect(0.56, 0.77, 0.64, 0.9, 0.02, t(0xFFE8505B)) + [0.33, 0.45, 0.67].map((x) => rect(x, 0.735, x + 0.03, 0.8, W)).join('') + rect(0.56, 0.84, 0.64, 0.86, W);
    case 'bandana': return path('M0.32 0.74L0.68 0.74L0.5 0.88Z', t(0xFF4DA8E8)) + [[0.42, 0.77], [0.5, 0.8], [0.58, 0.77], [0.5, 0.845]].map(([x, y]) => circ(x, y, 0.009, W)).join('');
    case 'pearls': return around(9, 20, 17.5, 0.15, 0.07, 0.72, (x, y) => circ(x, y, 0.019, 0xFFE9DFF2) + ring(x, y, 0.019, 0xFF9C8FB0, 0.004) + circ(x - 0.006, y - 0.006, 0.006, 0xCCFFFFFF));
    case 'medal': return path('M0.4 0.73L0.47 0.73L0.52 0.82L0.47 0.84Z', 0xFF4DA8E8) + path('M0.6 0.73L0.53 0.73L0.48 0.82L0.53 0.84Z', 0xFFE8505B) + circ(0.5, 0.86, 0.045, 0xFFFFC93C) + path(starD(0.5, 0.86, 0.028), 0xFFE8A93C);
    case 'whistle': return stroke('M0.36 0.73Q0.5 0.86 0.64 0.73', 0xFF4DA8E8, 0.008) + rrect(0.46, 0.8, 0.57, 0.85, 0.02, 0xFFC9CED6) + circ(0.47, 0.84, 0.028, 0xFFC9CED6) + circ(0.462, 0.83, 0.008, 0x66FFFFFF);
    case 'lettuce_scarf': return [...Array(7)].map((_, i) => circ(0.3 + i * 0.067, 0.765 + 0.008 * (i % 2), 0.042, 0xFF8CCB6E)).join('') + ell(0.55, 0.78, 0.65, 0.9, 0xFF6BA368) + [...Array(7)].map((_, i) => line(n(0.3 + i * 0.067), 0.74, n(0.3 + i * 0.067), 0.79, 0xFFDFF2C8, 0.005)).join('');
    case 'bell_collar': return rrect(0.3, 0.735, 0.7, 0.775, 0.02, t(0xFFE8505B)) + circ(0.5, 0.81, 0.038, 0xFFFFC93C) + line(0.47, 0.815, 0.53, 0.815, 0xFFC99A2B, 0.006) + circ(0.5, 0.83, 0.008, 0xFF8C6A1C) + circ(0.488, 0.795, 0.009, 0x88FFFFFF);
    case 'gold_chain': return around(10, 15, 16.7, 0.16, 0.08, 0.725, (x, y) => ellLine(x - 0.016, y - 0.01, x + 0.016, y + 0.01, 0xFFE8B23C, 0.009)) + circ(0.5, 0.84, 0.035, 0xFFFFC93C) + path(starD(0.5, 0.84, 0.02), 0xFFE8A93C);
  }
  return '';
}

function toy(id) {
  const o = {
    ball: circ(0.08, 0.85, 0.07, 0xFFE8505B) + rect(0.01, 0.835, 0.15, 0.865, W) + circ(0.06, 0.81, 0.015, 0x66FFFFFF),
    carrot_pillow: path('M-0.04 0.8Q0.1 0.76 0.22 0.86Q0.1 0.94 -0.04 0.9Z', 0xFFF28C28) + ell(-0.08, 0.78, 0, 0.84, 0xFF6BA368) + ell(-0.09, 0.84, -0.01, 0.9, 0xFF6BA368) + line(0.06, 0.82, 0.08, 0.86, 0xFFC8692A, 0.008) + line(0.12, 0.83, 0.14, 0.87, 0xFFC8692A, 0.008),
    tunnel: arcFill(-0.08, 0.7, 0.24, 1.02, 180, 180, 0xFF6BA368) + arcFill(-0.02, 0.76, 0.18, 0.98, 180, 180, 0xFF2E4A2C) + arcLine(-0.05, 0.73, 0.21, 0.99, 200, 60, 0xFF8CCB6E, 0.008),
    bird: `<g class="hop">${ell(0, 0.78, 0.14, 0.9, 0xFFFFD36B) + ell(0.04, 0.83, 0.11, 0.88, 0xFFE8B23C) + path('M0.14 0.82L0.18 0.835L0.14 0.85Z', 0xFFF28C28) + circ(0.11, 0.815, 0.008, 0xFF2B2118) + rect(0.05, 0.9, 0.058, 0.93, 0xFFF28C28) + rect(0.08, 0.9, 0.088, 0.93, 0xFFF28C28)}</g>`,
    dumbbell: rect(0, 0.875, 0.18, 0.89, 0xFF9AA0A8) + [-0.02, 0.155].map((x) => rrect(x, 0.83, x + 0.045, 0.93, 0.012, 0xFF3A3F4A)).join('') + rect(-0.01, 0.84, 0, 0.9, 0x44FFFFFF),
    stopwatch: rect(0.075, 0.74, 0.105, 0.77, 0xFF9AA0A8) + circ(0.09, 0.85, 0.075, 0xFFE8505B) + circ(0.09, 0.85, 0.058, W) + line(0.09, 0.85, 0.09, 0.81, 0xFF2B2118, 0.008) + line(0.09, 0.85, 0.115, 0.86, 0xFF2B2118, 0.008),
    cucumber: rrect(-0.04, 0.84, 0.2, 0.92, 0.04, 0xFF4E8C3E) + [0, 0.06, 0.12].map((x) => circ(x, 0.86, 0.006, 0xFF6BA368)).join('') + circ(0.22, 0.9, 0.035, 0xFFDFF2C8) + circ(0.22, 0.9, 0.02, 0xFFB8DC9C),
    teddy: circ(0.03, 0.72, 0.025, 0xFFB5763A) + circ(0.15, 0.72, 0.025, 0xFFB5763A) + ell(0, 0.8, 0.18, 0.93, 0xFFB5763A) + circ(0.09, 0.76, 0.055, 0xFFB5763A) + circ(0.01, 0.86, 0.025, 0xFFB5763A) + circ(0.17, 0.86, 0.025, 0xFFB5763A) +
      ell(0.065, 0.765, 0.115, 0.8, 0xFFE8C9A0) + ell(0.05, 0.84, 0.13, 0.91, 0xFFE8C9A0) + circ(0.072, 0.75, 0.007, 0xFF2B2118) + circ(0.108, 0.75, 0.007, 0xFF2B2118) + circ(0.09, 0.775, 0.008, 0xFF2B2118),
  }[id];
  return o ? `<g transform="translate(0.1 0.93) scale(1.35) translate(-0.1 -0.93)">${o}</g>` : '';
}

// The cavy, front-facing (a simpler drawing of Cavy.kt's head-and-body): coat colours by Fur.
const FURS = { GINGER: [0xFFE39B4C, 0xFFF6E7D2, null], WHITE: [0xFFF4EEE6, 0xFFFFFFFF, null], BLACK_WHITE: [0xFF2E2A28, 0xFFF4EEE6, null], TRICOLOUR: [0xFFE39B4C, 0xFFF4EEE6, 0xFF2E2A28],
  NELITO: [0xFF3A332F, 0xFFEDE5DA, null], OSCAR: [0xFFC98A4B, 0xFFF4EEE6, 0xFF3A332F] };
let uid = 0;
/** The cavy SVG wearing [wear] (slot -> item id), with [tints] (item id -> colour) and a [mood]: calm, happy, sleepy. */
export function cavySvg({ fur = 'GINGER', wear = {}, tints = {}, mood = 'calm', scene = true } = {}) {
  const [a, b, c] = FURS[fur] || FURS.GINGER, ear = shade(a, 0.8), id = 'cv' + ++uid;
  const tint = (x) => (x && TINTABLE.has(x) && tints[x] != null ? tints[x] >>> 0 : null);
  const bg = scene && wear.BG ? `<clipPath id="${id}b"><circle cx="0.5" cy="0.5" r="0.56"/></clipPath><g clip-path="url(#${id}b)">${background(wear.BG)}</g>` : '';
  const eyes = mood === 'sleepy'
    ? [0.37, 0.63].map((x) => arcLine(x - 0.045, 0.47, x + 0.045, 0.53, 20, 140, 0xFF2A1D17, 0.014)).join('')
    : [0.37, 0.63].map((x) => circ(x, 0.5, 0.048, 0xFF2A1D17) + circ(x + 0.015, 0.482, 0.017, W) + circ(x - 0.016, 0.516, 0.008, W)).join('');
  const mouth = mood === 'happy' ? path('M0.455 0.625Q0.5 0.7 0.545 0.625Q0.5 0.65 0.455 0.625Z', 0xFF8A3A3A)
    : arcLine(0.462, 0.6, 0.5, 0.64, 10, 160, 0xFF7A4B3A, 0.01) + arcLine(0.5, 0.6, 0.538, 0.64, 10, 160, 0xFF7A4B3A, 0.01);
  const body = `<clipPath id="${id}h"><ellipse cx="0.5" cy="0.57" rx="0.4" ry="0.35"/></clipPath>
    ${ell(0.16, 0.89, 0.84, 0.95, 0x33000000)}
    ${ell(0.17, 0.2, 0.36, 0.36, ear)}${ell(0.21, 0.24, 0.33, 0.34, 0xFFE8A79A)}${ell(0.64, 0.2, 0.83, 0.36, ear)}${ell(0.67, 0.24, 0.79, 0.34, 0xFFE8A79A)}
    ${ell(0.1, 0.22, 0.9, 0.92, a)}
    <g clip-path="url(#${id}h)">${c ? circ(0.22, 0.42, 0.2, c) : ''}${ell(0.42, 0.18, 0.58, 0.62, b)}${ell(0.3, 0.7, 0.7, 0.98, b)}</g>
    ${circ(0.36, 0.66, 0.07, b)}${circ(0.64, 0.66, 0.07, b)}${circ(0.31, 0.63, 0.035, mood === 'happy' ? 0x88F28C8C : 0x44F28C8C)}${circ(0.69, 0.63, 0.035, mood === 'happy' ? 0x88F28C8C : 0x44F28C8C)}
    ${eyes}${path('M0.47 0.592Q0.5 0.58 0.53 0.592Q0.5 0.63 0.47 0.592Z', 0xFFB5655A)}${mouth}
    ${ell(0.28, 0.87, 0.4, 0.93, 0xFFE8A79A)}${ell(0.6, 0.87, 0.72, 0.93, 0xFFE8A79A)}`;
  const hatSvg = wear.HAT ? hat(wear.HAT, tint(wear.HAT)) : '';
  return `<svg viewBox="-0.2 -0.12 1.4 1.16" class="cavy ${mood}" aria-hidden="true">${bg}${body}${wear.FACE ? face(wear.FACE, tint(wear.FACE)) : ''}${wear.NECK ? neck(wear.NECK, tint(wear.NECK)) : ''}${hatSvg}${wear.TOY ? toy(wear.TOY) : ''}</svg>`;
}
