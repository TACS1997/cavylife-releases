// CavyLife web: the parts of the Android app that work in a browser (also on iPhone, from the Home Screen).
// Everything stays in this browser (localStorage). Backups are the Android zip format, so they move both ways.
import * as L from './logic.js';
import { readZipEntry, makeZip } from './zip.js';

const KEY = 'cavylife';
let S = load();
let tab = 'home', sub = { progress: 'fasts', exercise: 'workout', food: 0 }, foodDay = L.dayKey(Date.now());
let FOODS = null, EXS = null, STAGES = null;

// ---------------- strings (EN + PT) ----------------
const T = {
  en: {
    home: 'Home', progress: 'Progress', exercise: 'Exercise', food: 'Food', me: 'Me',
    start_fast: 'Start fast', end_fast: 'End fast', eat_now: 'Eat now', fasting: 'Fasting', not_fasting: 'Not fasting',
    goal: 'Goal', goal_reached: 'Goal reached!', to_go: '%s to go', started: 'Started %s', next_fast: 'Next fast · goal %s',
    since_meal: 'Since your last fast: %s', edit_start: 'Change start', stage: 'Stage', next_stage: 'Next: %s in %s',
    water: 'Water', glass: '+ %s ml', water_today: '%s / %s L', weight: 'Weight', log_weight: 'Log weight', no_weight: 'No weight yet',
    kg: 'Weight (kg)', save: 'Save', cancel: 'Cancel', del: 'Delete', ok: 'OK', close: 'Close', add: 'Add', edit: 'Edit', when: 'When',
    fasts: 'Fasts', body: 'Body', water_tab: 'Water', none_yet: 'Nothing yet.', longest: 'Longest', average: 'Average', streak: 'Streak',
    fasts_n: 'Fasts', days: '%s days', bmi: 'BMI %s', target: 'Target %s kg', to_target: '%s kg to the target', change: '%s kg in about 2 weeks',
    measures: 'Measurements', part: 'Part', cm: 'cm', parts: { waist: 'Waist', hips: 'Hips', chest: 'Chest', arm: 'Arm', thigh: 'Thigh', neck: 'Neck' },
    workout: 'Workout', library: 'Exercises', history: 'History', start_workout: 'Start workout', finish: 'Finish', add_exercise: '+ Add exercise',
    add_set: '+ Set', reps: 'reps', rest: 'Rest', skip: 'Skip', search: 'Search', muscle: 'Muscle', gear: 'Equipment', any: 'Any',
    best: 'Best: %s', volume: '%s kg lifted', no_workouts: 'No workouts yet.', log_activity: 'Log an activity', minutes: 'Minutes', discard: 'Discard',
    activities: { WALK: 'Walk', RUN: 'Run', BIKE: 'Bike', SWIM: 'Swim', WEIGHTS: 'Weights', YOGA: 'Yoga', HIIT: 'HIIT', OTHER: 'Other', STAIRS: 'Stairs' },
    how: 'How to do it', today: 'Today', kcal_left: '%s kcal left', kcal_over: '%s kcal over', of_kcal: '%s of %s kcal',
    protein: 'Protein', carbs: 'Carbs', fat: 'Fat', add_food: '+ Add food', meal: 'Meal', grams: 'Grams', units: 'Units', recent: 'Recent', favs: 'Favourites',
    search_food: 'Search food', picked: 'In this meal', save_meal: 'Save meal', no_meals: 'No meals this day.', quick_kcal: 'Quick add (kcal)',
    food_setup: 'Set up calories', born: 'Year born', sex: 'Sex', male: 'Male', female: 'Female', activity: 'Daily activity',
    act_levels: ['Mostly sitting', 'On my feet some', 'Very active'], diet: 'Diet',
    diets: { BALANCED: 'Balanced', LOW_CARB: 'Low carb', KETO: 'Keto', HIGH_PROTEIN: 'High protein', VEGETARIAN: 'Vegetarian', VEGAN: 'Vegan' },
    own_kcal: 'My own kcal target (empty = calculated)', profile: 'Your cavy and you', cavy_name: 'Cavy name', height: 'Height (cm)',
    target_kg: 'Target weight (kg)', main_goal: 'Main goal', goals: { LOSE_WEIGHT: 'Lose weight', HEALTH: 'Health and energy', DISCIPLINE: 'Discipline', MUSCLE: 'Build muscle' },
    coat: 'Coat', furs: { GINGER: 'Ginger', WHITE: 'White', BLACK_WHITE: 'Black and white', TRICOLOUR: 'Tricolour', NELITO: 'Nelito', OSCAR: 'Oscar' },
    language: 'Language', water_goal: 'Water goal (ml, empty = from weight)', glass_ml: 'Glass size (ml)', max_fast: 'Longest goal (hours)',
    backup: 'Backup', export: 'Save a backup', import: 'Load a backup', import_ok: 'Backup loaded.', import_bad: 'That file is not a CavyLife backup.',
    import_ask: 'Replace everything in this browser with this backup?', backup_note: 'Same file as the Android app: Me > Backup there can load it, and this page loads Android backups.',
    install: 'On iPhone', install_note: 'Open this page in Safari, tap Share, then "Add to Home Screen". Open CavyLife from that icon: it works offline and Safari keeps its data (pages not added can lose data after a week unused).',
    credits: 'Data', credits_text: 'Exercises: free-exercise-db (Unlicense). Foods: USDA FoodData Central (public domain), CIQUAL 2020 (CC BY 4.0), Open Food Facts (ODbL).',
    welcome: 'Welcome to CavyLife', welcome_text: 'Fasting, water, weight, food and workouts, with your cavy. Everything stays on this device.',
    begin: 'Begin', or_import: 'Or load a backup from the Android app', level: 'Level %s', xp: '%s / %s XP to level %s',
    xp_how: 'XP: a fast 10 (+5 at its goal), a workout 10, a day at the water goal 3.', toilet: 'Bathroom', pee: 'Pee', poop: 'Poop',
    toilet_today: 'Today: %s pee · %s poop', delete_ask: 'Delete this?', end_ask: 'End the fast now?', note: 'Note', set_goal: 'Fasting goal',
    last_days: 'Last 14 days', start: 'Start', end: 'End', running: 'running', reached: 'goal reached', kcal: 'kcal', mine: 'Mine',
    a2hs: 'Add CavyLife to your Home Screen', a2hs_ios: 'Tap Share (the square with an arrow) at the bottom of Safari, then "Add to Home Screen". Then open CavyLife from its icon: it opens full screen, works offline and Safari keeps your data.', a2hs_other: 'Open the browser menu and choose "Add to Home screen" or "Install app". Then open CavyLife from its icon.', a2hs_install: 'Install', later: 'Later',
    new_food: '+ New food', food_name: 'Name', per100: 'Per 100 g', size: 'Meal size', sizes: ['Light', 'Normal', 'Big'],
  },
  pt: {
    home: 'Início', progress: 'Progresso', exercise: 'Exercício', food: 'Comida', me: 'Eu',
    start_fast: 'Começar jejum', end_fast: 'Terminar jejum', eat_now: 'Comer agora', fasting: 'Em jejum', not_fasting: 'Sem jejum',
    goal: 'Objetivo', goal_reached: 'Objetivo atingido!', to_go: 'Faltam %s', started: 'Começou %s', next_fast: 'Próximo jejum · objetivo %s',
    since_meal: 'Desde o último jejum: %s', edit_start: 'Mudar início', stage: 'Fase', next_stage: 'A seguir: %s daqui a %s',
    water: 'Água', glass: '+ %s ml', water_today: '%s / %s L', weight: 'Peso', log_weight: 'Registar peso', no_weight: 'Ainda sem peso',
    kg: 'Peso (kg)', save: 'Guardar', cancel: 'Cancelar', del: 'Apagar', ok: 'OK', close: 'Fechar', add: 'Juntar', edit: 'Editar', when: 'Quando',
    fasts: 'Jejuns', body: 'Corpo', water_tab: 'Água', none_yet: 'Ainda nada.', longest: 'Mais longo', average: 'Média', streak: 'Seguidos',
    fasts_n: 'Jejuns', days: '%s dias', bmi: 'IMC %s', target: 'Objetivo %s kg', to_target: '%s kg até ao objetivo', change: '%s kg em cerca de 2 semanas',
    measures: 'Medidas', part: 'Parte', cm: 'cm', parts: { waist: 'Cintura', hips: 'Anca', chest: 'Peito', arm: 'Braço', thigh: 'Coxa', neck: 'Pescoço' },
    workout: 'Treino', library: 'Exercícios', history: 'Histórico', start_workout: 'Começar treino', finish: 'Terminar', add_exercise: '+ Juntar exercício',
    add_set: '+ Série', reps: 'reps', rest: 'Descanso', skip: 'Saltar', search: 'Procurar', muscle: 'Músculo', gear: 'Equipamento', any: 'Qualquer',
    best: 'Melhor: %s', volume: '%s kg levantados', no_workouts: 'Ainda sem treinos.', log_activity: 'Registar atividade', minutes: 'Minutos', discard: 'Descartar',
    activities: { WALK: 'Caminhada', RUN: 'Corrida', BIKE: 'Bicicleta', SWIM: 'Natação', WEIGHTS: 'Pesos', YOGA: 'Ioga', HIIT: 'HIIT', OTHER: 'Outro', STAIRS: 'Escadas' },
    how: 'Como fazer', today: 'Hoje', kcal_left: 'Faltam %s kcal', kcal_over: '%s kcal a mais', of_kcal: '%s de %s kcal',
    protein: 'Proteína', carbs: 'Hidratos', fat: 'Gordura', add_food: '+ Juntar comida', meal: 'Refeição', grams: 'Gramas', units: 'Unidades', recent: 'Recentes', favs: 'Favoritos',
    search_food: 'Procurar comida', picked: 'Nesta refeição', save_meal: 'Guardar refeição', no_meals: 'Sem refeições neste dia.', quick_kcal: 'Adicionar rápido (kcal)',
    food_setup: 'Configurar calorias', born: 'Ano em que nasceste', sex: 'Sexo', male: 'Masculino', female: 'Feminino', activity: 'Atividade diária',
    act_levels: ['Quase sempre sentado', 'Algum tempo de pé', 'Muito ativo'], diet: 'Dieta',
    diets: { BALANCED: 'Equilibrada', LOW_CARB: 'Pouco hidratos', KETO: 'Keto', HIGH_PROTEIN: 'Muita proteína', VEGETARIAN: 'Vegetariana', VEGAN: 'Vegana' },
    own_kcal: 'O meu objetivo de kcal (vazio = calculado)', profile: 'O teu porquinho e tu', cavy_name: 'Nome do porquinho', height: 'Altura (cm)',
    target_kg: 'Peso objetivo (kg)', main_goal: 'Objetivo principal', goals: { LOSE_WEIGHT: 'Perder peso', HEALTH: 'Saúde e energia', DISCIPLINE: 'Disciplina', MUSCLE: 'Ganhar músculo' },
    coat: 'Pelagem', furs: { GINGER: 'Ruivo', WHITE: 'Branco', BLACK_WHITE: 'Preto e branco', TRICOLOUR: 'Tricolor', NELITO: 'Nelito', OSCAR: 'Oscar' },
    language: 'Língua', water_goal: 'Meta de água (ml, vazio = pelo peso)', glass_ml: 'Tamanho do copo (ml)', max_fast: 'Objetivo mais longo (horas)',
    backup: 'Cópia de segurança', export: 'Guardar cópia', import: 'Carregar cópia', import_ok: 'Cópia carregada.', import_bad: 'Esse ficheiro não é uma cópia do CavyLife.',
    import_ask: 'Substituir tudo neste navegador por esta cópia?', backup_note: 'O mesmo ficheiro da app Android: lá, Eu > Cópia de segurança carrega-o, e esta página carrega cópias do Android.',
    install: 'No iPhone', install_note: 'Abre esta página no Safari, toca em Partilhar e depois em "Adicionar ao ecrã principal". Abre o CavyLife por esse ícone: funciona sem internet e o Safari guarda os dados (páginas não adicionadas podem perder os dados ao fim de uma semana sem uso).',
    credits: 'Dados', credits_text: 'Exercícios: free-exercise-db (Unlicense). Comidas: USDA FoodData Central (domínio público), CIQUAL 2020 (CC BY 4.0), Open Food Facts (ODbL).',
    welcome: 'Bem-vindo ao CavyLife', welcome_text: 'Jejum, água, peso, comida e treinos, com o teu porquinho. Tudo fica neste aparelho.',
    begin: 'Começar', or_import: 'Ou carrega uma cópia da app Android', level: 'Nível %s', xp: '%s / %s XP para o nível %s',
    xp_how: 'XP: um jejum 10 (+5 no objetivo), um treino 10, um dia com a meta de água 3.', toilet: 'Casa de banho', pee: 'Xixi', poop: 'Cocó',
    toilet_today: 'Hoje: %s xixi · %s cocó', delete_ask: 'Apagar isto?', end_ask: 'Terminar o jejum agora?', note: 'Nota', set_goal: 'Objetivo do jejum',
    last_days: 'Últimos 14 dias', start: 'Início', end: 'Fim', running: 'a decorrer', reached: 'objetivo atingido', kcal: 'kcal', mine: 'Os meus',
    a2hs: 'Adiciona o CavyLife ao ecrã principal', a2hs_ios: 'Toca em Partilhar (o quadrado com uma seta) em baixo no Safari e depois em "Adicionar ao ecrã principal". Depois abre o CavyLife pelo ícone: abre em ecrã inteiro, funciona sem internet e o Safari guarda os teus dados.', a2hs_other: 'Abre o menu do navegador e escolhe "Adicionar ao ecrã principal" ou "Instalar app". Depois abre o CavyLife pelo ícone.', a2hs_install: 'Instalar', later: 'Mais tarde',
    new_food: '+ Nova comida', food_name: 'Nome', per100: 'Por 100 g', size: 'Tamanho da refeição', sizes: ['Leve', 'Normal', 'Grande'],
  },
};
const lang = () => S.settings.webLang || ((navigator.language || 'en').startsWith('pt') ? 'pt' : 'en');
const t = (k, ...a) => { let v = T[lang()][k] ?? T.en[k] ?? k; if (typeof v === 'string') a.forEach((x) => (v = v.replace('%s', x))); return v; };
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (v, d = 1) => Number(v).toLocaleString(lang() === 'pt' ? 'pt-PT' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });
const timeF = (ms) => new Date(ms).toLocaleTimeString(lang() === 'pt' ? 'pt-PT' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
const dateF = (ms) => new Date(ms).toLocaleDateString(lang() === 'pt' ? 'pt-PT' : 'en-GB', { day: 'numeric', month: 'short' });
const dtF = (ms) => `${dateF(ms)} ${timeF(ms)}`;
const localInput = (ms) => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * L.MIN); return d.toISOString().slice(0, 16); };
const fromInput = (v) => new Date(v).getTime();

// ---------------- storage ----------------
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return L.normalize(s); } catch {} return L.emptyState(); }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); render(); }
navigator.storage?.persist?.();

async function data(name) { return (await fetch(`data/${name}.json`)).json(); }
async function foods() { if (!FOODS) FOODS = [...await data('foods'), ...S.food.mine.map(mineFood)]; return FOODS; }
async function exs() { if (!EXS) EXS = await data('exercises'); return EXS; }
const mineFood = (e) => ({ id: e[0], en: e[1], pt: e[1], k: e[3] / e[2] * 100, p: e[4] / e[2] * 100, c: e[5] / e[2] * 100, f: e[6] / e[2] * 100, u: 'g', ug: 100 });
const foodName = (f) => (lang() === 'pt' ? f.pt : f.en) || f.en;
const exName = (id) => { const e = EXS?.find((x) => x.id === id); return e ? (lang() === 'pt' ? e.pt : e.en) : id.replace(/_/g, ' '); };
const muscleName = (m) => STAGES?.[lang()].muscles?.[m] || m;
const GEAR_PT = { bands: 'Elásticos', barbell: 'Barra', 'body only': 'Peso do corpo', cable: 'Cabo', dumbbell: 'Halteres', 'e-z curl bar': 'Barra EZ', 'exercise ball': 'Bola de exercício', 'foam roll': 'Rolo de espuma', kettlebells: 'Kettlebells', machine: 'Máquina', 'medicine ball': 'Bola medicinal', other: 'Outro' };
const gearName = (g) => (lang() === 'pt' ? GEAR_PT[g] || g : g.charAt(0).toUpperCase() + g.slice(1));
const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

// ---------------- the cavy (original drawing) ----------------
const FUR = { GINGER: ['#E39B4C', '#F6E7D2'], WHITE: ['#F4EEE6', '#FFFFFF'], BLACK_WHITE: ['#2E2A28', '#F4EEE6'], TRICOLOUR: ['#E39B4C', '#2E2A28'], NELITO: ['#3A332F', '#EDE5DA'], OSCAR: ['#C98A4B', '#F4EEE6'] };
function cavy(mood = 'calm') {
  const [a, b] = FUR[S.profile?.fur] || FUR.GINGER;
  const eye = mood === 'sleepy' ? '<path d="M70 50 q5 4 10 0" stroke="#2a1d17" stroke-width="2.5" fill="none" stroke-linecap="round"/>' : '<circle cx="75" cy="50" r="4.5" fill="#2a1d17"/><circle cx="76.5" cy="48.5" r="1.4" fill="#fff"/>';
  const mouth = mood === 'happy' ? '<path d="M93 62 q-4 6 -9 1" stroke="#7a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M93 61 q-3 3 -6 1" stroke="#7a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 120 90" class="cavy ${mood}" aria-hidden="true">
    <ellipse cx="60" cy="84" rx="40" ry="5" fill="#000" opacity=".18"/>
    <ellipse cx="50" cy="56" rx="40" ry="27" fill="${a}"/>
    <path d="M22 44 q10 -16 28 -14 q-6 18 -2 40 q-20 0 -26 -26z" fill="${b}" opacity=".9"/>
    <ellipse cx="80" cy="54" rx="22" ry="20" fill="${a}"/>
    <path d="M82 36 q12 4 14 20 q-8 8 -14 0z" fill="${b}"/>
    <ellipse cx="68" cy="36" rx="8" ry="6" fill="#C77B6B" transform="rotate(-25 68 36)"/>
    ${eye}${mouth}<ellipse cx="96" cy="57" rx="3.5" ry="2.6" fill="#B5655A"/>
    ${mood === 'happy' ? '<circle cx="84" cy="62" r="4" fill="#F28C8C" opacity=".5"/>' : ''}
    <ellipse cx="40" cy="81" rx="7" ry="3.5" fill="#E8A79A"/><ellipse cx="74" cy="81" rx="7" ry="3.5" fill="#E8A79A"/></svg>`;
}

// ---------------- dialogs ----------------
const dlg = document.getElementById('dlg');
function ask(html, onSave, opts = {}) {
  dlg.innerHTML = `<form method="dialog" class="sheet">${html}<div class="row end">
    ${opts.del ? `<button type="button" class="text danger" data-x="del">${t('del')}</button><span class="grow"></span>` : ''}
    <button type="button" class="text" data-x="cancel">${opts.cancelText || t('cancel')}</button>
    ${onSave ? `<button class="fill" value="ok">${opts.okText || t('save')}</button>` : ''}</div></form>`;
  const f = dlg.querySelector('form');
  f.onsubmit = (e) => { e.preventDefault(); if (onSave && onSave(Object.fromEntries(new FormData(f)), f) !== false) dlg.close(); };
  f.querySelector('[data-x=cancel]').onclick = () => dlg.close();
  f.querySelector('[data-x=del]')?.addEventListener('click', () => { if (confirm(t('delete_ask'))) { opts.del(); dlg.close(); } });
  dlg.showModal();
  opts.ready?.(f);
}
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3000); }

// ---------------- Home ----------------
function homeView(now) {
  const f = L.activeFast(S), st = STAGES?.[lang()];
  let ring = '', top, main, sub2 = '';
  if (f) {
    const m = L.lenMin(f, now), i = L.stageAt(m), pct = Math.min(1, m / f.goalMin), col = STAGES?.color[i] || '#F2A65A';
    ring = ringSvg(pct, col);
    top = `${t('fasting')} · ${t('goal')} ${f.goalMin / 60}h`;
    main = `<div class="big">${L.clock(now - f.start)}</div><div class="muted">${m >= f.goalMin ? t('goal_reached') : t('to_go', L.hm(f.goalMin - m))}</div>`;
    const ni = i + 1 < L.STAGE_FROM.length ? i + 1 : null;
    sub2 = `<button class="stage" data-act="stage" data-i="${i}" style="--c:${col}">${esc(st?.names[i] || '')}</button>
      ${ni != null ? `<div class="muted small">${t('next_stage', esc(st?.names[ni] || ''), L.hm(L.STAGE_FROM[ni] - m))}</div>` : ''}
      <div class="muted small">${t('started', dtF(f.start))} · <a href="#" data-act="edit-start">${t('edit_start')}</a></div>
      <div class="row"><button class="tonal grow" data-act="eat">${t('eat_now')}</button><button class="fill grow" data-act="end-fast">${t('end_fast')}</button></div>`;
  } else {
    const last = S.fasts.filter((x) => x.end != null).sort((a, b) => b.end - a.end)[0];
    ring = ringSvg(0, '#F2A65A');
    top = t('next_fast', `${S.goalMin / 60}h`);
    main = `<div class="big">${last ? L.clock(now - last.end) : '0:00:00'}</div><div class="muted">${last ? t('since_meal', '') : t('not_fasting')}</div>`;
    sub2 = `<div class="chips">${[12, 14, 16, 18, 20, 24, 36, 48].filter((h) => h * 60 <= maxFast()).map((h) => `<button class="chip ${S.goalMin === h * 60 ? 'on' : ''}" data-act="goal" data-h="${h}">${h}h</button>`).join('')}</div>
      <div class="row"><button class="tonal grow" data-act="eat">${t('eat_now')}</button><button class="fill grow" data-act="start-fast">${t('start_fast')}</button></div>`;
  }
  const mood = f ? (L.lenMin(f, now) >= f.goalMin ? 'happy' : 'calm') : (new Date(now).getHours() >= 23 || new Date(now).getHours() < 6 ? 'sleepy' : 'calm');
  return `<section class="hero"><div class="muted">${top}</div><div class="ringwrap">${ring}<div class="incavy">${cavy(mood)}</div></div>${main}${sub2}</section>
    ${waterCard(now)}${weightCard()}${foodCard(now)}${toiletCard(now)}`;
}
const maxFast = () => S.settings.maxFastMin || 2880;
function ringSvg(p, col) {
  const r = 46, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100" class="ring"><circle cx="50" cy="50" r="${r}" class="track"/><circle cx="50" cy="50" r="${r}" stroke="${col}" class="bar" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg>`;
}
function waterCard(now) {
  const today = L.waterOn(S, L.dayKey(now)), goal = L.waterTarget(S), g = L.glassMl(S);
  const list = S.drinks.filter((d) => L.dayKey(d.at) === L.dayKey(now)).sort((a, b) => b.at - a.at);
  return `<section class="card"><h3>💧 ${t('water')}</h3>
    <div class="row center"><div class="grow"><b class="mid">${t('water_today', num(today / 1000, 2), num(goal / 1000, 1))}</b>
    <div class="bar"><i style="width:${Math.min(100, today / goal * 100)}%"></i></div></div><button class="fill round" data-act="drink" aria-label="${t('glass', g)}">+</button></div>
    ${list.length ? `<div class="chips">${list.map((d) => `<button class="chip" data-act="edit-drink" data-id="${d.id}">${timeF(d.at)} · ${d.ml} ml</button>`).join('')}</div>` : ''}</section>`;
}
function weightCard() {
  const kg = L.currentKg(S), ch = L.weightChange(S), h = S.profile?.heightCm;
  return `<section class="card tap" data-act="go-body"><div class="row center"><h3 class="grow">⚖️ ${t('weight')}</h3><button class="outline" data-act="log-weight">${t('log_weight')}</button></div>
    <b class="mid">${kg ? `${num(kg)} kg` : t('no_weight')}</b>
    <div class="muted">${[ch != null ? `${ch <= 0 ? '↘' : '↗'} ${t('change', (ch > 0 ? '+' : '') + num(ch))}` : '', kg && h ? t('bmi', num(L.bmi(kg, h))) : '', S.profile?.targetKg && kg ? t('to_target', num(Math.abs(kg - S.profile.targetKg))) : ''].filter(Boolean).join(' · ')}</div></section>`;
}
function foodCard(now) {
  const tg = L.foodTargets(S, now), tot = L.mealTotals(S.meals.filter((m) => L.dayKey(m.at) === L.dayKey(now)));
  return `<section class="card tap" data-act="go-food"><h3>🍽️ ${t('food')}</h3><b class="mid">${tg ? t('of_kcal', Math.round(tot.k), tg.kcal) : `${Math.round(tot.k)} kcal`}</b>
    ${tg ? `<div class="bar"><i style="width:${Math.min(100, tot.k / tg.kcal * 100)}%"></i></div>` : ''}</section>`;
}
function toiletCard(now) {
  const today = S.toilet.filter((x) => L.dayKey(x[1]) === L.dayKey(now));
  return `<section class="card"><h3>🚻 ${t('toilet')}</h3><div>${t('toilet_today', today.filter((x) => !x[2]).length, today.filter((x) => x[2]).length)}</div>
    <div class="row"><button class="tonal grow" data-act="pee">💧 ${t('pee')}</button><button class="tonal grow" data-act="poop">💩 ${t('poop')}</button></div></section>`;
}

// ---------------- Progress ----------------
function progressView(now) {
  const tabs = ['fasts', 'body', 'water_tab'];
  const head = `<div class="tabs">${tabs.map((k) => `<button class="${sub.progress === k ? 'on' : ''}" data-act="sub" data-tab="progress" data-k="${k}">${t(k)}</button>`).join('')}</div>`;
  if (sub.progress === 'fasts') {
    const done = S.fasts.filter((f) => f.end != null).sort((a, b) => b.start - a.start);
    const lens = done.map((f) => L.lenMin(f));
    return head + `<section class="card"><div class="stats">
      <div><b>${done.length}</b><span>${t('fasts_n')}</span></div><div><b>${lens.length ? L.hm(Math.max(...lens)) : '–'}</b><span>${t('longest')}</span></div>
      <div><b>${lens.length ? L.hm(lens.reduce((a, b) => a + b, 0) / lens.length) : '–'}</b><span>${t('average')}</span></div><div><b>${L.streak(S, now)}</b><span>${t('streak')}</span></div></div></section>
      <section class="card">${done.length ? done.slice(0, 200).map((f) => `<button class="line" data-act="edit-fast" data-id="${f.id}"><span class="grow">${dtF(f.start)} → ${timeF(f.end)}</span>
        <b>${L.hm(L.lenMin(f))}</b> ${L.reachedGoal(f) ? '✅' : `<span class="muted small">/${f.goalMin / 60}h</span>`}</button>`).join('') : `<p class="muted">${t('none_yet')}</p>`}</section>`;
  }
  if (sub.progress === 'body') {
    const w = L.sortedWeights(S), kg = L.currentKg(S), h = S.profile?.heightCm, tgt = S.profile?.targetKg;
    const ms = [...S.measures].sort((a, b) => b.at - a.at);
    return head + `<section class="card"><div class="row center"><h3 class="grow">${t('weight')}</h3><button class="fill" data-act="log-weight">${t('log_weight')}</button></div>
      <b class="mid">${kg ? `${num(kg)} kg` : t('no_weight')}</b><div class="muted">${[kg && h ? t('bmi', num(L.bmi(kg, h))) : '', tgt ? t('target', num(tgt)) : '', tgt && kg ? t('to_target', num(Math.abs(kg - tgt))) : ''].filter(Boolean).join(' · ')}</div>
      ${w.length >= 2 ? lineChart(w.map((x) => [x.at, x.kg]), tgt) : ''}</section>
      <section class="card">${w.length ? [...w].reverse().slice(0, 100).map((x) => `<button class="line" data-act="edit-weight" data-at="${x.at}"><span class="grow">${dtF(x.at)}</span><b>${num(x.kg)} kg</b></button>`).join('') : `<p class="muted">${t('none_yet')}</p>`}</section>
      <section class="card"><div class="row center"><h3 class="grow">📏 ${t('measures')}</h3><button class="outline" data-act="log-measure">${t('add')}</button></div>
      ${ms.length ? ms.slice(0, 60).map((m) => `<button class="line" data-act="edit-measure" data-id="${m.id}"><span class="grow">${dateF(m.at)} · ${esc(t('parts')[m.p] || m.p)}</span><b>${num(m.cm)} cm</b></button>`).join('') : `<p class="muted">${t('none_yet')}</p>`}</section>`;
  }
  const goal = L.waterTarget(S), days = [...Array(14)].map((_, i) => { const d = new Date(now); d.setDate(d.getDate() - 13 + i); return d.getTime(); });
  return head + `<section class="card"><h3>${t('last_days')}</h3>${lineChart(days.map((d) => [d, L.waterOn(S, L.dayKey(d)) / 1000]), goal / 1000, 2)}
    ${[...days].reverse().map((d) => { const ml = L.waterOn(S, L.dayKey(d)); return `<div class="line"><span class="grow">${dateF(d)}</span><b>${num(ml / 1000, 2)} L</b> ${ml >= goal ? '✅' : ''}</div>`; }).join('')}</section>`;
}
/** A line through [x, y] points, with an optional dashed goal line. */
function lineChart(pts, goal, dec = 1) {
  const W = 320, H = 150, P = 28, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]).concat(goal != null ? [goal] : []);
  let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
  const X = (x) => P + (x - xs[0]) / Math.max(1, xs.at(-1) - xs[0]) * (W - P - 8), Y = (y) => 8 + (hi - y) / (hi - lo) * (H - 30);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">
    <text x="2" y="${Y(hi - pad) + 4}">${num(hi - pad, dec)}</text><text x="2" y="${Y(lo + pad) + 4}">${num(lo + pad, dec)}</text>
    <text x="${P}" y="${H - 4}">${dateF(xs[0])}</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">${dateF(xs.at(-1))}</text>
    ${goal != null ? `<line x1="${P}" x2="${W - 8}" y1="${Y(goal)}" y2="${Y(goal)}" class="goal"/>` : ''}
    <path d="${d}" class="ln"/>${pts.map((p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.5"><title>${dateF(p[0])}: ${num(p[1], dec)}</title></circle>`).join('')}</svg>`;
}

// ---------------- Exercise ----------------
let lib = { q: '', mu: '', eq: '', pick: false };
function exerciseView(now) {
  const tabs = ['workout', 'library', 'history'];
  const head = `<div class="tabs">${tabs.map((k) => `<button class="${sub.exercise === k ? 'on' : ''}" data-act="sub" data-tab="exercise" data-k="${k}">${t(k)}</button>`).join('')}</div>`;
  if (sub.exercise === 'library') return head + libraryView(false);
  if (sub.exercise === 'history') {
    const ws = S.workouts.filter((w) => w.end != null).sort((a, b) => b.start - a.start);
    return head + `<section class="card">${ws.length ? ws.slice(0, 200).map((w) => `<button class="line" data-act="edit-workout" data-id="${w.id}"><span class="grow">${dtF(w.start)} · ${esc(w.name || t('activities')[w.activity] || w.activity)}
      <span class="muted small">${(w.steps || []).map((s) => esc(exName(s.ex))).slice(0, 4).join(', ')}</span></span><b>${L.hm((w.end - w.start) / L.MIN)}</b></button>`).join('') : `<p class="muted">${t('no_workouts')}</p>`}</section>`;
  }
  const w = S.workouts.find((x) => x.end == null);
  if (!w) return head + `<section class="hero">${cavy('calm')}<button class="fill wide" data-act="start-workout">${t('start_workout')}</button>
    <button class="outline wide" data-act="log-activity">${t('log_activity')}</button></section>`;
  return head + `<section class="card"><div class="row center"><b class="grow mid">${L.clock(now - w.start)}</b>
    <button class="text danger" data-act="discard-workout">${t('discard')}</button><button class="fill" data-act="finish-workout">${t('finish')}</button></div></section>
    ${w.steps.map((st, si) => { const best = L.bestSet(S, st.ex, w.id); return `<section class="card"><div class="row center"><h3 class="grow">${esc(exName(st.ex))}</h3>
      <button class="text small" data-act="ex-info" data-ex="${esc(st.ex)}">ⓘ</button><button class="text small danger" data-act="del-step" data-si="${si}">✕</button></div>
      ${best ? `<div class="muted small">${t('best', `${num(best.kg)} kg × ${best.r}`)}</div>` : ''}
      ${st.sets.map((x, i) => `<div class="set ${x.d ? 'done' : ''}"><span class="muted">${i + 1}</span>
        <label><input type="number" inputmode="decimal" step="0.5" min="0" value="${x.kg}" data-act="set-kg" data-si="${si}" data-i="${i}"> kg</label>
        <label><input type="number" inputmode="numeric" min="0" value="${x.r}" data-act="set-r" data-si="${si}" data-i="${i}"> ${t('reps')}</label>
        <button class="tick" data-act="tick" data-si="${si}" data-i="${i}" aria-label="✓">${x.d ? '✓' : ''}</button></div>`).join('')}
      <button class="text" data-act="add-set" data-si="${si}">${t('add_set')}</button></section>`; }).join('')}
    <button class="tonal wide" data-act="pick-exercise">${t('add_exercise')}</button>${restOverlay(now)}`;
}
let restUntil = 0;
function restOverlay(now) {
  if (restUntil <= now) return '';
  return `<div class="rest"><div class="muted">${t('rest')}</div><div class="big">${L.clock(restUntil - now).slice(2)}</div>
    <div class="row"><button class="tonal" data-act="rest" data-d="-15">−15</button><button class="tonal" data-act="rest" data-d="15">+15</button><button class="fill" data-act="rest" data-d="0">${t('skip')}</button></div></div>`;
}
function libraryView(pick) {
  if (!EXS) { exs().then(render); return '<p class="muted">…</p>'; }
  const mus = [...new Set(EXS.flatMap((e) => e.mu))].sort(), eqs = [...new Set(EXS.map((e) => e.eq))].sort();
  return `<div class="filters"><input type="search" placeholder="${t('search')}" value="${esc(lib.q)}" data-act="lib-q" autocomplete="off">
    <div class="row"><select data-act="lib-mu"><option value="">${t('muscle')}</option>${mus.map((m) => `<option value="${esc(m)}" ${lib.mu === m ? 'selected' : ''}>${esc(muscleName(m))}</option>`).join('')}</select>
    <select data-act="lib-eq"><option value="">${t('gear')}</option>${eqs.map((m) => `<option value="${esc(m)}" ${lib.eq === m ? 'selected' : ''}>${esc(gearName(m))}</option>`).join('')}</select></div></div>
    <div class="grid" id="libgrid">${libItems(pick)}</div>`;
}
function libItems(pick) {
  const q = L.fold(lib.q.trim());
  const list = EXS.filter((e) => (!lib.mu || e.mu.includes(lib.mu)) && (!lib.eq || e.eq === lib.eq) && (!q || L.fold(`${e.en} ${e.pt}`).includes(q)))
    .sort((a, b) => (S.settings.favs?.includes(b.id) ? 1 : 0) - (S.settings.favs?.includes(a.id) ? 1 : 0) || exName(a.id).localeCompare(exName(b.id))).slice(0, 300);
  return list.map((e) => `<button class="ex" data-act="${pick ? 'add-step' : 'ex-info'}" data-ex="${esc(e.id)}">
    ${e.img[0] ? `<img loading="lazy" src="${IMG + e.img[0]}" alt="">` : '<div class="noimg">🏋️</div>'}<span>${esc(lang() === 'pt' ? e.pt : e.en)}</span></button>`).join('');
}

// ---------------- Food ----------------
function foodView(now) {
  const day = foodDay, ms = S.meals.filter((m) => L.dayKey(m.at) === day).sort((a, b) => a.at - b.at);
  const tg = L.foodTargets(S, now), tot = L.mealTotals(ms), isToday = day === L.dayKey(now);
  const d0 = new Date(day + 'T12:00').getTime();
  const macro = (k, v, g) => `<div class="macro"><span>${t(k)}</span><div class="bar"><i style="width:${g ? Math.min(100, v / g * 100) : 0}%"></i></div><b>${Math.round(v)}${g ? `/${g}` : ''} g</b></div>`;
  return `<div class="row center daynav"><button class="text" data-act="day" data-d="-1">‹</button><b class="grow center-text">${isToday ? t('today') : dateF(d0)}</b>
    <button class="text" data-act="day" data-d="1" ${isToday ? 'disabled' : ''}>›</button><button class="text" data-act="food-setup" aria-label="${t('food_setup')}">⚙️</button></div>
    <section class="card"><b class="mid">${tg ? (tot.k <= tg.kcal ? t('kcal_left', Math.round(tg.kcal - tot.k)) : t('kcal_over', Math.round(tot.k - tg.kcal))) : `${Math.round(tot.k)} kcal`}</b>
    <div class="muted">${tg ? t('of_kcal', Math.round(tot.k), tg.kcal) : `<a href="#" data-act="food-setup">${t('food_setup')}</a>`}</div>
    ${tg ? `<div class="bar"><i style="width:${Math.min(100, tot.k / tg.kcal * 100)}%"></i></div>` : ''}
    ${macro('protein', tot.p, tg?.p)}${macro('carbs', tot.c, tg?.c)}${macro('fat', tot.f, tg?.f)}</section>
    <div class="row"><button class="fill grow" data-act="new-meal">${t('add_food')}</button><button class="tonal grow" data-act="quick-kcal">${t('quick_kcal')}</button></div>
    <section class="card">${ms.length ? ms.map((m) => { const k = L.mealTotals([m]).k; return `<button class="line" data-act="edit-meal" data-id="${m.id}"><span class="grow">${timeF(m.at)} · ${esc(m.foods?.map((e) => entryName(e)).join(', ') || m.note || t('meal'))}</span><b>${Math.round(k)} kcal</b></button>`; }).join('') : `<p class="muted">${t('no_meals')}</p>`}</section>`;
}
const entryName = (e) => { const f = FOODS?.find((x) => x.id === e[0]); return f ? foodName(f) : e[1]; };

/** The meal sheet: time + foods; nothing is written until Save (like Android 1.79). Saving a meal ends a running fast at the meal time. */
async function mealSheet(meal) {
  await foods();
  const items = meal?.foods ? meal.foods.map((e) => [...e]) : [];
  let q = '', list = 0, at = meal?.at ?? (foodDay === L.dayKey(Date.now()) ? Date.now() : new Date(foodDay + 'T12:00').getTime());
  const fp = () => {
    if (q.trim()) return L.foodSearch(q, FOODS);
    if (list === 0) return S.food.recent.map((id) => FOODS.find((f) => f.id === id)).filter(Boolean);
    if (list === 1) return FOODS.filter((f) => S.food.favs.includes(f.id));
    return S.food.mine.map(mineFood);
  };
  ask(`<h2>${t('meal')}</h2><label>${t('when')}<input type="datetime-local" name="at" value="${localInput(at)}" required></label>
    <div id="picked"></div><input type="search" id="fq" placeholder="${t('search_food')}" autocomplete="off">
    <div class="chips" id="fl"></div><div class="results" id="fr"></div>`, (v) => {
    if (!items.length) return false;
    const when = fromInput(v.at);
    if (meal) { meal.at = when; meal.foods = items; }
    else {
      S.meals.push({ id: L.newId(S.meals), at: when, size: 1, note: '', carbs: null, foods: items });
      const f = L.activeFast(S); if (f && when > f.start) L.endFast(S, when);
    }
    S.food.recent = [...new Set([...items.map((e) => e[0]), ...S.food.recent])].slice(0, 30);
    save();
  }, { del: meal ? () => { S.meals = S.meals.filter((m) => m !== meal); save(); } : null, okText: t('save_meal'), ready: (form) => {
    const pick = form.querySelector('#picked'), fr = form.querySelector('#fr'), fl = form.querySelector('#fl');
    const draw = () => {
      pick.innerHTML = items.length ? `<h4>${t('picked')} · ${Math.round(items.reduce((a, e) => a + e[3], 0))} kcal</h4>` + items.map((e, i) => `<div class="line"><span class="grow">${esc(entryName(e))} · ${Math.round(e[2])} g</span><b>${Math.round(e[3])} kcal</b><button type="button" class="text danger" data-i="${i}">✕</button></div>`).join('') : '';
      fl.innerHTML = q.trim() ? '' : [t('recent'), t('favs'), t('mine')].map((n, i) => `<button type="button" class="chip ${list === i ? 'on' : ''}" data-l="${i}">${n}</button>`).join('') + `<button type="button" class="chip" data-new="1">${t('new_food')}</button>`;
      fr.innerHTML = fp().map((f) => `<div class="line"><button type="button" class="grow plain" data-f="${esc(f.id)}">${esc(foodName(f))}<span class="muted small">${Math.round(f.k)} kcal/100 g</span></button>
        <button type="button" class="text" data-fav="${esc(f.id)}" aria-label="★">${S.food.favs.includes(f.id) ? '★' : '☆'}</button></div>`).join('');
      fr.scrollTop = 0; // a new search or list starts at the top
    };
    form.querySelector('#fq').oninput = (e) => { q = e.target.value; draw(); };
    pick.onclick = (e) => { const i = e.target.dataset.i; if (i != null) { items.splice(+i, 1); draw(); } };
    fl.onclick = (e) => { if (e.target.dataset.l != null) { list = +e.target.dataset.l; draw(); } if (e.target.dataset.new) newFood(draw); };
    fr.onclick = (e) => {
      const fav = e.target.closest('[data-fav]')?.dataset.fav;
      if (fav) { S.food.favs = S.food.favs.includes(fav) ? S.food.favs.filter((x) => x !== fav) : [...S.food.favs, fav]; localStorage.setItem(KEY, JSON.stringify(S)); draw(); return; }
      const id = e.target.closest('[data-f]')?.dataset.f; if (!id) return;
      const f = FOODS.find((x) => x.id === id), unit = f.u === 'u' && f.ug ? f.ug : null;
      const g = prompt(`${foodName(f)}\n${t('grams')}${unit ? ` (1 ${t('units').toLowerCase()} = ${unit} g)` : ''}`, String(unit || 100));
      const n = parseFloat(String(g).replace(',', '.'));
      if (n > 0) { items.push(L.entry(f, n, foodName(f))); draw(); }
    };
    draw();
  } });
}
function newFood(done) {
  const name = prompt(t('food_name')); if (!name) return;
  const k = parseFloat(String(prompt(`${t('per100')}: kcal`) || '').replace(',', '.')); if (!(k >= 0)) return;
  const n = (x) => parseFloat(String(prompt(`${t('per100')}: ${t(x)} (g)`, '0') || '0').replace(',', '.')) || 0;
  const e = [`m${Date.now()}`, name, 100, k, n('protein'), n('carbs'), n('fat')];
  S.food.mine.push(e); FOODS?.push(mineFood(e)); localStorage.setItem(KEY, JSON.stringify(S)); done();
}

// ---------------- Me ----------------
function meView() {
  const p = S.profile || {}, fp = S.food.profile, lv = L.levelOf(L.xp(S));
  const opt = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(v)}</option>`).join('');
  return `<section class="hero">${cavy('happy')}<h2>${esc(p.cavyName || 'Bolota')}</h2><button class="chip on" data-act="level">${t('level', lv.n)}</button></section>
    <form class="card" data-form="profile"><h3>${t('profile')}</h3>
      <label>${t('cavy_name')}<input name="cavyName" value="${esc(p.cavyName || '')}" maxlength="30"></label>
      <label>${t('coat')}<select name="fur">${opt(t('furs'), p.fur)}</select></label>
      <label>${t('main_goal')}<select name="mainGoal">${opt(t('goals'), p.mainGoal)}</select></label>
      <div class="row"><label class="grow">${t('height')}<input name="heightCm" type="number" inputmode="numeric" min="100" max="250" value="${p.heightCm || ''}"></label>
      <label class="grow">${t('target_kg')}<input name="targetKg" type="number" inputmode="decimal" step="0.1" min="30" max="300" value="${p.targetKg ?? ''}"></label></div>
      <button class="fill">${t('save')}</button></form>
    <form class="card" data-form="settings"><label>${t('language')}<select name="webLang"><option value="en" ${lang() === 'en' ? 'selected' : ''}>English</option><option value="pt" ${lang() === 'pt' ? 'selected' : ''}>Português</option></select></label>
      <div class="row"><label class="grow">${t('water_goal')}<input name="waterTargetMl" type="number" inputmode="numeric" min="500" max="8000" step="50" value="${S.settings.waterTargetMl || ''}"></label>
      <label class="grow">${t('glass_ml')}<input name="glassMl" type="number" inputmode="numeric" min="50" max="1500" step="10" value="${L.glassMl(S)}"></label></div>
      <label>${t('max_fast')}<input name="maxFastH" type="number" inputmode="numeric" min="12" max="48" value="${maxFast() / 60}"></label>
      <button class="fill">${t('save')}</button></form>
    <section class="card"><h3>${t('food_setup')}</h3><p class="muted">${fp ? `${t('diets')[fp.diet] || ''} · ${L.foodTargets(S)?.kcal ?? '–'} kcal` : ''}</p><button class="outline" data-act="food-setup">${t('edit')}</button></section>
    <section class="card"><h3>${t('backup')}</h3><p class="muted small">${t('backup_note')}</p><div class="row"><button class="fill grow" data-act="export">${t('export')}</button>
      <label class="tonal grow filebtn">${t('import')}<input type="file" accept=".zip,.json,application/zip,application/json" data-act="import" hidden></label></div></section>
    <section class="card"><h3>${t('install')}</h3><p class="muted small">${t('install_note')}</p></section>
    <section class="card"><h3>${t('credits')}</h3><p class="muted small">${t('credits_text')}</p><p class="muted small">CavyLife web · ${S.fasts.length} / ${S.workouts.length} / ${S.meals.length}</p></section>`;
}
function foodSetup() {
  const fp = S.food.profile || { born: 1990, sex: 'MALE', act: 0, diet: 'BALANCED', kcal: null };
  const opt = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${String(cur) === k ? 'selected' : ''}>${esc(v)}</option>`).join('');
  ask(`<h2>${t('food_setup')}</h2><label>${t('born')}<input name="born" type="number" min="1920" max="2015" value="${fp.born}" required></label>
    <label>${t('sex')}<select name="sex">${opt({ MALE: t('male'), FEMALE: t('female') }, fp.sex)}</select></label>
    <label>${t('activity')}<select name="act">${opt(Object.fromEntries(t('act_levels').map((v, i) => [i, v])), fp.act)}</select></label>
    <label>${t('diet')}<select name="diet">${opt(t('diets'), fp.diet)}</select></label>
    <label>${t('own_kcal')}<input name="kcal" type="number" min="800" max="6000" value="${fp.kcal ?? ''}"></label>`, (v) => {
    S.food.profile = { born: +v.born, sex: v.sex, act: +v.act, diet: v.diet, kcal: v.kcal ? +v.kcal : null }; save();
  });
}

// ---------------- onboarding ----------------
function welcomeView() {
  return `<section class="hero">${cavy('happy')}<h1>${t('welcome')}</h1><p class="muted">${t('welcome_text')}</p></section>
    <form class="card" data-form="welcome"><label>${t('cavy_name')}<input name="cavyName" value="Bolota" maxlength="30" required></label>
    <label>${t('main_goal')}<select name="mainGoal">${Object.entries(t('goals')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <div class="row"><label class="grow">${t('height')}<input name="heightCm" type="number" inputmode="numeric" min="100" max="250" required></label>
    <label class="grow">${t('kg')}<input name="kg" type="number" inputmode="decimal" step="0.1" min="30" max="300"></label></div>
    <button class="fill wide">${t('begin')}</button></form>
    <section class="card"><p class="muted">${t('or_import')}</p><label class="tonal filebtn">${t('import')}<input type="file" accept=".zip,.json,application/zip,application/json" data-act="import" hidden></label></section>`;
}

// ---------------- render + events ----------------
const view = document.getElementById('view'), nav = document.getElementById('nav'), top = document.getElementById('top');
function render() {
  const now = Date.now();
  document.documentElement.lang = lang();
  const keepScroll = view.scrollTop, focus = document.activeElement?.dataset?.act;
  if (!S.profile) { nav.hidden = true; top.innerHTML = ''; view.innerHTML = welcomeView(); return; }
  nav.hidden = false;
  const lv = L.levelOf(L.xp(S));
  top.innerHTML = `<button class="chip" data-act="level">${t('level', lv.n)}</button>`;
  nav.innerHTML = [['home', '🏠'], ['progress', '📈'], ['exercise', '🏋️'], ['food', '🍽️'], ['me', '🐹']].map(([k, i]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-k="${k}"><span>${i}</span>${t(k)}</button>`).join('');
  view.innerHTML = { home: homeView, progress: progressView, exercise: exerciseView, food: foodView, me: meView }[tab](now);
  view.scrollTop = keepScroll;
  if (focus === 'lib-q') { const q = view.querySelector('[data-act=lib-q]'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}
// Only the clock parts change each second: redraw Home / the workout timer without touching inputs being typed in.
setInterval(() => {
  if (!S.profile || dlg.open) return;
  const a = document.activeElement;
  if (a && (a.tagName === 'INPUT' || a.tagName === 'SELECT')) return;
  if (restUntil && restUntil <= Date.now()) { restUntil = 0; beep(); }
  if (tab === 'home' || (tab === 'exercise' && sub.exercise === 'workout' && S.workouts.some((w) => w.end == null))) render();
}, 1000);
function beep() {
  try { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.25, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6); o.start(); o.stop(c.currentTime + 0.6); } catch {}
  navigator.vibrate?.([200, 100, 200]);
}

const curW = () => S.workouts.find((w) => w.end == null);
const acts = {
  tab: (d) => { tab = d.k; view.scrollTop = 0; render(); },
  sub: (d) => { sub[d.tab] = d.k; view.scrollTop = 0; render(); },
  'go-body': () => { tab = 'progress'; sub.progress = 'body'; view.scrollTop = 0; render(); },
  'go-food': () => { tab = 'food'; foodDay = L.dayKey(Date.now()); view.scrollTop = 0; render(); },
  goal: (d) => { S.goalMin = +d.h * 60; save(); },
  'start-fast': () => { L.startFast(S); save(); },
  'end-fast': () => { if (confirm(t('end_ask'))) { L.endFast(S); save(); } },
  eat: () => mealSheet(null),
  stage: (d) => ask(`<h2>${esc(STAGES[lang()].names[d.i])}</h2><p>${esc(STAGES[lang()].desc[d.i])}</p>`, null, { cancelText: t('close') }),
  'edit-start': () => { const f = L.activeFast(S); ask(`<h2>${t('edit_start')}</h2><label>${t('start')}<input type="datetime-local" name="s" value="${localInput(f.start)}" max="${localInput(Date.now())}" required></label>`, (v) => { f.start = Math.min(Date.now(), fromInput(v.s)); save(); }); },
  drink: () => { S.drinks.push({ id: L.newId(S.drinks), at: Date.now(), ml: L.glassMl(S) }); save(); },
  'edit-drink': (d) => { const x = S.drinks.find((y) => y.id === +d.id); ask(`<h2>${t('water')}</h2><label>ml<input name="ml" type="number" min="10" max="3000" value="${x.ml}" required></label><label>${t('when')}<input type="datetime-local" name="at" value="${localInput(x.at)}" required></label>`, (v) => { x.ml = +v.ml; x.at = fromInput(v.at); save(); }, { del: () => { S.drinks = S.drinks.filter((y) => y !== x); save(); } }); },
  'log-weight': (d, e) => { e.stopPropagation(); weightSheet(null); },
  'edit-weight': (d) => weightSheet(S.weights.find((w) => w.at === +d.at)),
  'log-measure': () => measureSheet(null),
  'edit-measure': (d) => measureSheet(S.measures.find((m) => m.id === +d.id)),
  'edit-fast': (d) => { const f = S.fasts.find((x) => x.id === +d.id); ask(`<h2>${t('fasts')}</h2><label>${t('start')}<input type="datetime-local" name="s" value="${localInput(f.start)}" required></label>
    <label>${t('end')}<input type="datetime-local" name="e" value="${localInput(f.end)}" required></label><label>${t('goal')} (h)<input name="g" type="number" min="12" max="48" value="${f.goalMin / 60}"></label>
    <label>${t('note')}<input name="n" value="${esc(f.note || '')}"></label>`, (v) => { const s = fromInput(v.s), en = fromInput(v.e); if (en <= s) return false; Object.assign(f, { start: s, end: en, goalMin: +v.g * 60, note: v.n }); save(); }, { del: () => { S.fasts = S.fasts.filter((x) => x !== f); save(); } }); },
  pee: () => { S.toilet.push([L.newId(S.toilet.map((x) => ({ id: x[0] }))), Date.now(), false, 0]); save(); },
  poop: () => { S.toilet.push([L.newId(S.toilet.map((x) => ({ id: x[0] }))), Date.now(), true, 0]); save(); },
  level: () => { const lv = L.levelOf(L.xp(S)); ask(`<h2>${t('level', lv.n)}</h2><div class="bar"><i style="width:${lv.into / lv.need * 100}%"></i></div><p>${t('xp', lv.into, lv.need, lv.n + 1)}</p><p class="muted small">${t('xp_how')}</p>`, null, { cancelText: t('close') }); },
  // exercise
  'start-workout': () => { S.workouts.push(L.newWorkout(S)); save(); },
  'finish-workout': () => { const w = curW(); w.steps.forEach((s) => (s.sets = s.sets.filter((x) => x.d))); w.steps = w.steps.filter((s) => s.sets.length); w.end = Date.now(); restUntil = 0; if (!w.steps.length) S.workouts = S.workouts.filter((x) => x !== w); save(); },
  'discard-workout': () => { if (confirm(t('delete_ask'))) { S.workouts = S.workouts.filter((x) => x !== curW()); restUntil = 0; save(); } },
  'pick-exercise': async () => { await exs(); lib.pick = true; ask(`<h2>${t('add_exercise')}</h2><div id="pick">${libraryView(true)}</div>`, null, { ready: (f) => wireLibrary(f.querySelector('#pick'), true) }); },
  'add-step': (d) => { const w = curW(); const best = L.bestSet(S, d.ex); const st = L.newStep(d.ex); if (best) st.sets[0] = { r: best.r, kg: best.kg, d: false, w: false }; w.steps.push(st); dlg.close(); save(); },
  'del-step': (d) => { curW().steps.splice(+d.si, 1); save(); },
  'add-set': (d) => { const st = curW().steps[+d.si], last = st.sets.at(-1) || { r: 10, kg: 0 }; st.sets.push({ r: last.r, kg: last.kg, d: false, w: false }); save(); },
  tick: (d) => { const st = curW().steps[+d.si], x = st.sets[+d.i]; x.d = !x.d; if (x.d) restUntil = Date.now() + (st.rest || 90) * 1000; save(); },
  rest: (d) => { restUntil = +d.d === 0 ? 0 : Math.max(Date.now(), restUntil + +d.d * 1000); render(); },
  'ex-info': async (d) => { await exs(); const e = EXS.find((x) => x.id === d.ex); if (!e) return; const fav = S.settings.favs?.includes(e.id);
    ask(`<h2>${esc(lang() === 'pt' ? e.pt : e.en)}</h2>${e.img.length ? `<img class="photo" src="${IMG + e.img[0]}" alt="">` : ''}<p class="muted small">${esc(e.mu.map(muscleName).join(', '))} · ${esc(gearName(e.eq))}</p>
      <h4>${t('how')}</h4><ol>${e.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`, () => { S.settings.favs = fav ? S.settings.favs.filter((x) => x !== e.id) : [...(S.settings.favs || []), e.id]; save(); },
      { okText: fav ? '★' : '☆', cancelText: t('close') }); },
  'log-activity': () => ask(`<h2>${t('log_activity')}</h2><label>${t('exercise')}<select name="a">${Object.entries(t('activities')).filter(([k]) => k !== 'WEIGHTS' && k !== 'STAIRS').map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <label>${t('start')}<input type="datetime-local" name="s" value="${localInput(Date.now() - 30 * L.MIN)}" required></label><label>${t('minutes')}<input name="m" type="number" min="1" max="600" value="30" required></label>`,
    (v) => { const w = L.newWorkout(S, fromInput(v.s), v.a); w.end = w.start + +v.m * L.MIN; S.workouts.push(w); save(); }),
  'edit-workout': async (d) => { await exs(); const w = S.workouts.find((x) => x.id === +d.id);
    ask(`<h2>${dtF(w.start)}</h2><p class="muted">${L.hm((w.end - w.start) / L.MIN)} · ${t('volume', Math.round(L.workoutVolume(w)))}</p>${(w.steps || []).map((s) => `<h4>${esc(exName(s.ex))}</h4><p>${s.sets.filter((x) => x.d).map((x) => `${num(x.kg)} kg × ${x.r}`).join(' · ')}</p>`).join('')}`,
      null, { cancelText: t('close'), del: () => { S.workouts = S.workouts.filter((x) => x !== w); save(); } }); },
  // food
  day: (d) => { const x = new Date(foodDay + 'T12:00'); x.setDate(x.getDate() + +d.d); foodDay = L.dayKey(Math.min(Date.now(), x.getTime())); render(); },
  'new-meal': () => mealSheet(null),
  'edit-meal': (d) => { const m = S.meals.find((x) => x.id === +d.id); if (m.foods?.length) mealSheet(m); else quickKcal(m); },
  'quick-kcal': () => quickKcal(null),
  'food-setup': () => foodSetup(),
  export: () => {
    const blob = new Blob([makeZip('data.json', JSON.stringify(S))], { type: 'application/zip' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `cavylife-backup-${L.dayKey(Date.now())}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};
function quickKcal(m) {
  ask(`<h2>${t('quick_kcal')}</h2><label>kcal<input name="k" type="number" min="1" max="5000" value="${m?.kcal ?? ''}" required></label><label>${t('note')}<input name="n" value="${esc(m?.note || '')}"></label>
    <label>${t('when')}<input type="datetime-local" name="at" value="${localInput(m?.at ?? Date.now())}" required></label>`, (v) => {
    const at = fromInput(v.at);
    if (m) Object.assign(m, { kcal: +v.k, note: v.n, at }); else { S.meals.push({ id: L.newId(S.meals), at, size: 1, note: v.n, carbs: null, kcal: +v.k }); const f = L.activeFast(S); if (f && at > f.start) L.endFast(S, at); }
    save();
  }, { del: m ? () => { S.meals = S.meals.filter((x) => x !== m); save(); } : null });
}
function weightSheet(w) {
  ask(`<h2>${t('weight')}</h2><label>${t('kg')}<input name="kg" type="number" inputmode="decimal" step="0.1" min="20" max="400" value="${w?.kg ?? L.currentKg(S) ?? ''}" required></label>
    <label>${t('when')}<input type="datetime-local" name="at" value="${localInput(w?.at ?? Date.now())}" required></label>`, (v) => {
    const kg = parseFloat(v.kg), at = fromInput(v.at); if (!(kg > 0)) return false;
    if (w) Object.assign(w, { kg, at }); else S.weights.push({ at, kg, source: 'manual' });
    save();
  }, { del: w ? () => { S.weights = S.weights.filter((x) => x !== w); save(); } : null });
}
function measureSheet(m) {
  ask(`<h2>${t('measures')}</h2><label>${t('part')}<select name="p">${Object.entries(t('parts')).map(([k, v]) => `<option value="${k}" ${m?.p === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
    <label>${t('cm')}<input name="cm" type="number" inputmode="decimal" step="0.1" min="10" max="300" value="${m?.cm ?? ''}" required></label>
    <label>${t('when')}<input type="datetime-local" name="at" value="${localInput(m?.at ?? Date.now())}" required></label>`, (v) => {
    if (m) Object.assign(m, { p: v.p, cm: +v.cm, at: fromInput(v.at) }); else S.measures.push({ id: L.newId(S.measures), at: fromInput(v.at), p: v.p, cm: +v.cm });
    save();
  }, { del: m ? () => { S.measures = S.measures.filter((x) => x !== m); save(); } : null });
}
/** Library filters redraw only the grid, and a new search or filter starts it at the top. */
function wireLibrary(root, pick) {
  const grid = () => root.querySelector('.grid');
  const redo = () => { grid().innerHTML = libItems(pick); grid().scrollTop = 0; (root.closest('dialog') || view).scrollTop = 0; };
  root.querySelector('[data-act=lib-q]').oninput = (e) => { lib.q = e.target.value; redo(); };
  root.querySelector('[data-act=lib-mu]').onchange = (e) => { lib.mu = e.target.value; redo(); };
  root.querySelector('[data-act=lib-eq]').onchange = (e) => { lib.eq = e.target.value; redo(); };
  if (pick) grid().onclick = (e) => { const b = e.target.closest('[data-act=add-step]'); if (b) acts['add-step'](b.dataset, e); };
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
  if (dlg.open && !dlg.contains(el)) return;
  if (dlg.contains(el) && el.dataset.act === 'add-step') return; // handled by wireLibrary
  const fn = acts[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, e);
});
// Sets: typed numbers are kept without a redraw (the keyboard stays up).
view.addEventListener('change', async (e) => {
  const d = e.target.dataset;
  if (d.act === 'set-kg' || d.act === 'set-r') { const x = curW().steps[+d.si].sets[+d.i]; if (d.act === 'set-kg') x.kg = Math.max(0, parseFloat(e.target.value) || 0); else x.r = Math.max(0, parseInt(e.target.value) || 0); localStorage.setItem(KEY, JSON.stringify(S)); }
});
document.addEventListener('change', async (e) => {
  if (e.target.dataset.act !== 'import') return;
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
    const buf = await file.arrayBuffer();
    const text = new Uint8Array(buf)[0] === 0x50 ? await readZipEntry(buf, 'data.json') : new TextDecoder().decode(buf);
    const s = JSON.parse(text);
    if (!s || !s.profile || !Array.isArray(s.fasts)) throw new Error('not a backup');
    if (S.profile && !confirm(t('import_ask'))) return;
    S = L.normalize(s); FOODS = null; save(); toast(t('import_ok'));
  } catch { toast(t('import_bad')); }
});
document.addEventListener('submit', (e) => {
  const f = e.target.dataset.form; if (!f) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  if (f === 'welcome') {
    S.profile = { mainGoal: v.mainGoal, extraGoals: [], heightCm: +v.heightCm, targetKg: null, experience: 'NEW', usualStartMin: 1200, cavyName: v.cavyName.trim() || 'Bolota', fur: 'GINGER' };
    if (parseFloat(v.kg) > 0) S.weights.push({ at: Date.now(), kg: parseFloat(v.kg), source: 'manual' });
  }
  if (f === 'profile') Object.assign(S.profile, { cavyName: v.cavyName.trim() || 'Bolota', fur: v.fur, mainGoal: v.mainGoal, heightCm: +v.heightCm || S.profile.heightCm, targetKg: parseFloat(v.targetKg) || null });
  if (f === 'settings') { S.settings.webLang = v.webLang; S.settings.waterTargetMl = +v.waterTargetMl || null; S.settings.glassMl = +v.glassMl || 250; S.settings.maxFastMin = Math.min(48, Math.max(12, +v.maxFastH || 48)) * 60; if (S.goalMin > S.settings.maxFastMin) S.goalMin = S.settings.maxFastMin; }
  save(); toast('✓');
});
// Library on the Exercise tab: wire its inputs after each draw.
new MutationObserver(() => { const r = view.querySelector('.filters'); if (r && !r.dataset.wired) { r.dataset.wired = 1; wireLibrary(view, false); } }).observe(view, { childList: true });

data('stages').then((s) => { STAGES = s; render(); askHomeScreen(); });

// On every start in a plain browser tab (not opened from the Home Screen icon): ask to add it, with the steps for this phone.
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });
function askHomeScreen() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone || dlg.open) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  setTimeout(() => ask(`<div class="hero"><img src="icon.svg" alt="" width="72" height="72"><h2>${t('a2hs')}</h2></div><p>${t(ios ? 'a2hs_ios' : 'a2hs_other')}</p>`,
    installEvent && !ios ? () => { installEvent.prompt(); } : null, { cancelText: t('later'), okText: t('a2hs_install') }), 600);
}
exs();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
