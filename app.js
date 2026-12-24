// CavyLife web: the parts of the Android app that work in a browser (also on iPhone, from the Home Screen), in 3 tabs:
// Hoje (the day: dial, quick logs, advice, food, workout, timeline), Progresso (fasts, body, training, day by day), Eu.
// Everything stays in this browser (localStorage). Backups are the Android zip format, so they move both ways.
import * as L from './logic.js';
import { readZipEntry, makeZip } from './zip.js';
import * as Wd from './wardrobe.js';
import * as M from './mealplan.js';
import * as B from './brains.js';
import * as K from './maker.js';

const KEY = 'cavylife';
let S = load();
let tab = 'today', page = null, sub = 'fasts', wtab = 'HAT', planDay = null, calMonth = null, dayView = null, showAll = {};
let FOODS = null, FMAP = null, EXS = null, EXMAP = null, STAGES = null, TX = null, MEALS = null, SWAPS = null;
let mk = null, mkPlan = null; // workout maker choices and its last plan

// ---------------- strings: web-only words (EN + PT); everything else comes from the Android strings (tx) ----------------
const T = {
  en: {
    today: 'Today', progress: 'Progress', me: 'Me',
    start_fast: 'Start fast', end_fast: 'End fast', eat_now: 'Eat now', fasting: 'Fasting', goal: 'Goal', goal_reached: 'Goal reached', to_go: '{1} to go',
    started: 'Started {1}', next_fast: 'Next fast, goal {1}', since_last: 'since your last fast', edit_start: 'Change start', next_stage: 'Next: {1} in {2}',
    window_closes: 'Eating window until {1}', window_over: 'Eating window over: a good time to start',
    water: 'Water', weight: 'Weight', meal: 'Meal', workout: 'Workout', log_weight: 'Log weight', no_weight: 'No weight yet', kg: 'Weight (kg)',
    save: 'Save', cancel: 'Cancel', del: 'Delete', close: 'Close', add: 'Add', edit: 'Edit', when: 'When', skip: 'Skip', back: 'Back',
    fasts: 'Fasts', body: 'Body', training: 'Training', days_tab: 'Day by day', none_yet: 'Nothing yet.', show_all: 'Show all', show_less: 'Show less',
    count: 'Fasts', average: 'Average', longest: 'Longest', pct_goal: 'At goal', streak: 'Days in a row', best_streak: 'Best run',
    hunger_hours: 'When hunger comes', for_you: 'For you', your_day: 'Your day', food_today: 'Food today', next_planned: 'Next in your plan',
    week_plan: 'Week plan', workout_now: 'Workout in progress', continue: 'Continue', suggested: 'Suggested workout', make_it: 'Change and start',
    start_this: 'Start workout', other_option: 'Another option', maker: 'Workout maker', place_body: 'No equipment', min_n: '{1} min',
    recovery: 'Muscle recovery', ready: 'ready', hours_left: '{1} h to rest', sets_week: 'Hard sets this week', records: 'Records', no_workouts: 'No workouts yet.',
    bmi: 'BMI {1}', target: 'Target {1} kg', to_target: '{1} kg to the target', change: '{1} kg in about 2 weeks', weigh_ins: 'Weigh-ins', water14: 'Water, last 14 days',
    measures: 'Measurements', part: 'Part', cm: 'cm', parts: { waist: 'Waist', hips: 'Hips', chest: 'Chest', arm: 'Arm', thigh: 'Thigh', neck: 'Neck' },
    library: 'Exercises', finish: 'Finish', add_exercise: 'Add exercise', add_set: 'Add a set', reps: 'reps', rest: 'Rest', warm: 'W',
    search: 'Search', muscle: 'Muscle', gear: 'Equipment', best: 'Best: {1}', volume: '{1} kg lifted', log_activity: 'Log an activity', minutes: 'Minutes', discard: 'Discard',
    activities: { WALK: 'Walk', RUN: 'Run', BIKE: 'Bike', SWIM: 'Swim', WEIGHTS: 'Weights', YOGA: 'Yoga', HIIT: 'HIIT', OTHER: 'Other', STAIRS: 'Stairs' },
    how: 'How to do it', kcal_left: '{1} kcal left', kcal_over: '{1} kcal over', of_kcal: '{1} of {2} kcal',
    protein: 'Protein', carbs: 'Carbs', fat: 'Fat', add_food: 'Add food', grams: 'Grams', units: 'Units', recent: 'Recent', favs: 'Favourites', mine: 'Mine',
    search_food: 'Search food', picked: 'In this meal', save_meal: 'Save meal', no_meals: 'No meals yet today.', quick_kcal: 'Quick kcal',
    food_setup: 'Calories', born: 'Year born', sex: 'Sex', male: 'Male', female: 'Female', activity: 'Daily activity',
    act_levels: ['Mostly sitting', 'On my feet some', 'Very active'], diet: 'Diet',
    diets: { BALANCED: 'Balanced', LOW_CARB: 'Low carb', KETO: 'Keto', HIGH_PROTEIN: 'High protein', VEGETARIAN: 'Vegetarian', VEGAN: 'Vegan' },
    own_kcal: 'My own kcal target (empty = worked out)', profile: 'Your cavy and you', cavy_name: 'Cavy name', height: 'Height (cm)',
    target_kg: 'Target weight (kg)', main_goal: 'Main goal', goals: { LOSE_WEIGHT: 'Lose weight', HEALTH: 'Health and energy', DISCIPLINE: 'Discipline', MUSCLE: 'Build muscle' },
    experience: 'Experience', exps: { NEW: 'New to it', SOME: 'Some', EXPERIENCED: 'A lot' }, usual_start: 'I usually start fasting at',
    coat: 'Coat', furs: { GINGER: 'Ginger', WHITE: 'White', BLACK_WHITE: 'Black and white', TRICOLOUR: 'Tricolour', NELITO: 'Nelito', OSCAR: 'Oscar' },
    settings: 'Settings', language: 'Language', water_goal: 'Water goal (ml, empty = from weight)', glass_ml: 'Glass size (ml)', max_fast: 'Longest goal (hours)',
    coach_auto: 'The coach may suggest a new goal', screen_on: 'Keep the screen on during a workout', train_days: 'Workouts a week',
    backup: 'Backup', export: 'Save a backup', import: 'Load a backup', import_ok: 'Backup loaded.', import_bad: 'That file is not a CavyLife backup.',
    import_ask: 'Replace everything in this browser with this backup?', backup_note: 'Same file as the Android app: Me > Backup there loads it, and this page loads Android backups.',
    install: 'On iPhone', install_note: 'Open this page in Safari, tap Share, then "Add to Home Screen". Open CavyLife from that icon: it works offline and Safari keeps its data.',
    credits: 'Data and fonts', credits_text: 'Exercises: free-exercise-db (Unlicense). Foods: USDA FoodData Central (public domain), CIQUAL 2020 (CC BY 4.0), Open Food Facts (ODbL). Meal photos: Wikimedia Commons (each credited in meal-photos.txt). Font: Rubik (SIL Open Font License).',
    welcome: 'Welcome to CavyLife', welcome_text: 'Fasting, water, weight, food and workouts, with your cavy. Everything stays on this device.',
    begin: 'Begin', or_import: 'Or load a backup from the Android app', level: 'Level {1}', xp: '{1} of {2} XP to level {3}',
    xp_how: 'XP: a fast 10 (+5 at its goal), a workout 10, a day at the water goal 3.',
    delete_ask: 'Delete this?', note: 'Note', start: 'Start', end: 'End', kcal: 'kcal',
    wardrobe: 'Wardrobe', badges: 'Badges', badges_n: '{1} of {2}', wearing: 'Wearing', yours: 'Yours', or_level: 'or level {1}', original: 'Original', need_more: '{1} more carrots needed',
    buy_wear: 'Buy for {1} and wear', take_off: 'Take off', wear: 'Wear', swap: 'You already have this: {1}. Pick another for free:', carrots: 'Carrots',
    c_fast: 'Fast at its goal', c_streak: 'Streak bonus', c_workout: 'Workout', c_water: 'Water goal', c_steps: 'Step goal', c_weight: 'Weigh-in', c_stairs: 'Stairs goal', c_couples: 'Together', c_games: 'Mini games',
    meal_plan: 'Meal plan', plan_none: 'A week of meals that fits your diet, calories, allergies and cooking time, with a shopping list.', plan_make: 'Make my plan',
    shopping: 'Shopping list', plan_prefs: 'Plan choices', plan_day_kcal: 'About {1} kcal this day', ate_out: 'Eaten out', ate_home: 'Not eaten out', plan_new: 'New plan',
    ingredients: 'Ingredients', plan_change: 'Another meal', log_it: 'I ate this', need_it: 'Need it', have_it: 'Have it', at_home: 'Already at home', share: 'Share',
    a2hs: 'Add CavyLife to your Home Screen', a2hs_ios: 'Tap Share (the square with an arrow) at the bottom of Safari, then "Add to Home Screen". Then open CavyLife from its icon: it opens full screen, works offline and Safari keeps your data.', a2hs_other: 'Open the browser menu and choose "Add to Home screen" or "Install app". Then open CavyLife from its icon.', a2hs_install: 'Install', later: 'Later',
    saved: 'Saved', history: 'History', all_ready: 'Every muscle is rested.', new_food: 'New food', food_name: 'Name', per100: 'Per 100 g', yesterday: 'Yesterday', water_n: '{1} ml of water', meal_k: 'Meal, {1} kcal', hunger_k: 'Hungry', stage_now: 'You are here',
  },
  pt: {
    today: 'Hoje', progress: 'Progresso', me: 'Eu',
    start_fast: 'Começar jejum', end_fast: 'Terminar jejum', eat_now: 'Comer agora', fasting: 'Em jejum', goal: 'Objetivo', goal_reached: 'Objetivo atingido', to_go: 'Faltam {1}',
    started: 'Começou {1}', next_fast: 'Próximo jejum, objetivo {1}', since_last: 'desde o último jejum', edit_start: 'Mudar início', next_stage: 'A seguir: {1} daqui a {2}',
    window_closes: 'Janela para comer até às {1}', window_over: 'A janela para comer acabou: boa altura para começar',
    water: 'Água', weight: 'Peso', meal: 'Refeição', workout: 'Treino', log_weight: 'Registar peso', no_weight: 'Ainda sem peso', kg: 'Peso (kg)',
    save: 'Guardar', cancel: 'Cancelar', del: 'Apagar', close: 'Fechar', add: 'Juntar', edit: 'Editar', when: 'Quando', skip: 'Saltar', back: 'Voltar',
    fasts: 'Jejuns', body: 'Corpo', training: 'Treino', days_tab: 'Dia a dia', none_yet: 'Ainda nada.', show_all: 'Ver tudo', show_less: 'Ver menos',
    count: 'Jejuns', average: 'Média', longest: 'Mais longo', pct_goal: 'No objetivo', streak: 'Dias seguidos', best_streak: 'Melhor sequência',
    hunger_hours: 'Quando aparece a fome', for_you: 'Para ti', your_day: 'O teu dia', food_today: 'Comida hoje', next_planned: 'A seguir no teu plano',
    week_plan: 'Plano da semana', workout_now: 'Treino a decorrer', continue: 'Continuar', suggested: 'Treino sugerido', make_it: 'Mudar e começar',
    start_this: 'Começar treino', other_option: 'Outra opção', maker: 'Criar treino', place_body: 'Sem equipamento', min_n: '{1} min',
    recovery: 'Recuperação dos músculos', ready: 'pronto', hours_left: 'faltam {1} h de descanso', sets_week: 'Séries duras esta semana', records: 'Recordes', no_workouts: 'Ainda sem treinos.',
    bmi: 'IMC {1}', target: 'Objetivo {1} kg', to_target: '{1} kg até ao objetivo', change: '{1} kg em cerca de 2 semanas', weigh_ins: 'Pesagens', water14: 'Água, últimos 14 dias',
    measures: 'Medidas', part: 'Parte', cm: 'cm', parts: { waist: 'Cintura', hips: 'Anca', chest: 'Peito', arm: 'Braço', thigh: 'Coxa', neck: 'Pescoço' },
    library: 'Exercícios', finish: 'Terminar', add_exercise: 'Juntar exercício', add_set: 'Juntar série', reps: 'reps', rest: 'Descanso', warm: 'A',
    search: 'Procurar', muscle: 'Músculo', gear: 'Equipamento', best: 'Melhor: {1}', volume: '{1} kg levantados', log_activity: 'Registar atividade', minutes: 'Minutos', discard: 'Descartar',
    activities: { WALK: 'Caminhada', RUN: 'Corrida', BIKE: 'Bicicleta', SWIM: 'Natação', WEIGHTS: 'Pesos', YOGA: 'Ioga', HIIT: 'HIIT', OTHER: 'Outro', STAIRS: 'Escadas' },
    how: 'Como fazer', kcal_left: 'Faltam {1} kcal', kcal_over: '{1} kcal a mais', of_kcal: '{1} de {2} kcal',
    protein: 'Proteína', carbs: 'Hidratos', fat: 'Gordura', add_food: 'Juntar comida', grams: 'Gramas', units: 'Unidades', recent: 'Recentes', favs: 'Favoritos', mine: 'Os meus',
    search_food: 'Procurar comida', picked: 'Nesta refeição', save_meal: 'Guardar refeição', no_meals: 'Ainda sem refeições hoje.', quick_kcal: 'Kcal rápido',
    food_setup: 'Calorias', born: 'Ano em que nasceste', sex: 'Sexo', male: 'Masculino', female: 'Feminino', activity: 'Atividade diária',
    act_levels: ['Quase sempre sentado', 'Algum tempo de pé', 'Muito ativo'], diet: 'Dieta',
    diets: { BALANCED: 'Equilibrada', LOW_CARB: 'Pouco hidratos', KETO: 'Keto', HIGH_PROTEIN: 'Muita proteína', VEGETARIAN: 'Vegetariana', VEGAN: 'Vegana' },
    own_kcal: 'O meu objetivo de kcal (vazio = calculado)', profile: 'O teu porquinho e tu', cavy_name: 'Nome do porquinho', height: 'Altura (cm)',
    target_kg: 'Peso objetivo (kg)', main_goal: 'Objetivo principal', goals: { LOSE_WEIGHT: 'Perder peso', HEALTH: 'Saúde e energia', DISCIPLINE: 'Disciplina', MUSCLE: 'Ganhar músculo' },
    experience: 'Experiência', exps: { NEW: 'Estou a começar', SOME: 'Alguma', EXPERIENCED: 'Muita' }, usual_start: 'Costumo começar o jejum às',
    coat: 'Pelagem', furs: { GINGER: 'Ruivo', WHITE: 'Branco', BLACK_WHITE: 'Preto e branco', TRICOLOUR: 'Tricolor', NELITO: 'Nelito', OSCAR: 'Oscar' },
    settings: 'Definições', language: 'Língua', water_goal: 'Meta de água (ml, vazio = pelo peso)', glass_ml: 'Tamanho do copo (ml)', max_fast: 'Objetivo mais longo (horas)',
    coach_auto: 'O treinador pode sugerir um novo objetivo', screen_on: 'Manter o ecrã ligado durante o treino', train_days: 'Treinos por semana',
    backup: 'Cópia de segurança', export: 'Guardar cópia', import: 'Carregar cópia', import_ok: 'Cópia carregada.', import_bad: 'Esse ficheiro não é uma cópia do CavyLife.',
    import_ask: 'Substituir tudo neste navegador por esta cópia?', backup_note: 'O mesmo ficheiro da app Android: lá, Eu > Cópia de segurança carrega-o, e esta página carrega cópias do Android.',
    install: 'No iPhone', install_note: 'Abre esta página no Safari, toca em Partilhar e depois em "Adicionar ao ecrã principal". Abre o CavyLife por esse ícone: funciona sem internet e o Safari guarda os dados.',
    credits: 'Dados e letra', credits_text: 'Exercícios: free-exercise-db (Unlicense). Comidas: USDA FoodData Central (domínio público), CIQUAL 2020 (CC BY 4.0), Open Food Facts (ODbL). Fotos das refeições: Wikimedia Commons (cada uma creditada em meal-photos.txt). Letra: Rubik (SIL Open Font License).',
    welcome: 'Bem-vindo ao CavyLife', welcome_text: 'Jejum, água, peso, comida e treinos, com o teu porquinho. Tudo fica neste aparelho.',
    begin: 'Começar', or_import: 'Ou carrega uma cópia da app Android', level: 'Nível {1}', xp: '{1} de {2} XP para o nível {3}',
    xp_how: 'XP: um jejum 10 (+5 no objetivo), um treino 10, um dia com a meta de água 3.',
    delete_ask: 'Apagar isto?', note: 'Nota', start: 'Início', end: 'Fim', kcal: 'kcal',
    wardrobe: 'Guarda-roupa', badges: 'Conquistas', badges_n: '{1} de {2}', wearing: 'Vestido', yours: 'É teu', or_level: 'ou nível {1}', original: 'Original', need_more: 'Faltam {1} cenouras',
    buy_wear: 'Comprar por {1} e vestir', take_off: 'Tirar', wear: 'Vestir', swap: 'Já tens este: {1}. Escolhe outro de graça:', carrots: 'Cenouras',
    c_fast: 'Jejum no objetivo', c_streak: 'Bónus de dias seguidos', c_workout: 'Treino', c_water: 'Meta de água', c_steps: 'Meta de passos', c_weight: 'Pesagem', c_stairs: 'Meta de escadas', c_couples: 'Juntos', c_games: 'Mini jogos',
    meal_plan: 'Plano de refeições', plan_none: 'Uma semana de refeições à medida da tua dieta, calorias, alergias e tempo para cozinhar, com lista de compras.', plan_make: 'Fazer o meu plano',
    shopping: 'Lista de compras', plan_prefs: 'Escolhas do plano', plan_day_kcal: 'Cerca de {1} kcal neste dia', ate_out: 'Comi fora', ate_home: 'Não comi fora', plan_new: 'Novo plano',
    ingredients: 'Ingredientes', plan_change: 'Outra refeição', log_it: 'Comi isto', need_it: 'Preciso', have_it: 'Tenho', at_home: 'Já tenho em casa', share: 'Partilhar',
    a2hs: 'Adiciona o CavyLife ao ecrã principal', a2hs_ios: 'Toca em Partilhar (o quadrado com uma seta) em baixo no Safari e depois em "Adicionar ao ecrã principal". Depois abre o CavyLife pelo ícone: abre em ecrã inteiro, funciona sem internet e o Safari guarda os teus dados.', a2hs_other: 'Abre o menu do navegador e escolhe "Adicionar ao ecrã principal" ou "Instalar app". Depois abre o CavyLife pelo ícone.', a2hs_install: 'Instalar', later: 'Mais tarde',
    saved: 'Guardado', history: 'Histórico', all_ready: 'Todos os músculos estão descansados.', new_food: 'Nova comida', food_name: 'Nome', per100: 'Por 100 g', yesterday: 'Ontem', water_n: '{1} ml de água', meal_k: 'Refeição, {1} kcal', hunger_k: 'Fome', stage_now: 'Estás aqui',
  },
};
const lang = () => S.settings.webLang || ((navigator.language || 'en').startsWith('pt') ? 'pt' : 'en');
const fill = (v, a) => (typeof v === 'string' ? v.replace(/\{(\d)\}/g, (_, n) => a[n - 1] ?? '') : v);
const t = (k, ...a) => fill(T[lang()][k] ?? T.en[k] ?? k, a);
/** An Android string (strings.xml / info.xml, EN or PT). */
const tx = (k, ...a) => fill(TX?.[lang()]?.[k] ?? TX?.en?.[k] ?? '', a);
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const loc = () => (lang() === 'pt' ? 'pt-PT' : 'en-GB');
const num = (v, d = 1) => Number(v).toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d });
const timeF = (ms) => new Date(ms).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
const dateF = (ms) => new Date(ms).toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
const dayF = (ms) => new Date(ms).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
/** A chart axis date: with the year once the chart spans half a year. */
const axisF = (ms, span) => new Date(ms).toLocaleDateString(loc(), span > 180 * L.DAY ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
const dtF = (ms) => `${dateF(ms)}, ${timeF(ms)}`;
const hhmm = (min) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const fmtGoal = (min) => (min % 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min / 60}h`);
const localInput = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * L.MIN).toISOString().slice(0, 16);
const fromInput = (v) => new Date(v).getTime();
/** The time typed in a form; still the same minute as [orig] = [orig] itself (the box drops the seconds). */
const timeOr = (v, orig) => { const x = fromInput(v); return orig != null && Math.floor(x / L.MIN) === Math.floor(orig / L.MIN) ? orig : x; };
const plain = (s) => String(s).replace(/^[^\p{L}\p{N}]+/u, ''); // Android labels with a leading emoji, without it

// ---------------- icons (one stroke set, 24 px) ----------------
const ICONS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  water: '<path d="M12 3c3.2 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.8-6.8 6-11z"/>',
  food: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2.2 2-2.2 6.5 0 8.5V21"/>',
  scale: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0M12 10l1.5-2.5"/>',
  dumbbell: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  carrot: '<path d="M14.6 9.4c1.6 1.6 1.6 3.4.2 4.8l-8.6 7.1c-1 .8-2.3-.5-1.5-1.5l7.1-8.6c1.4-1.4 3.2-1.4 4.8.2z"/><path d="M15 9l2.2-5M15 9l5-2.2M15 9l3.3-3.3M9.5 15l1.5 1.5"/>',
  spark: '<path d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', flame: '<path d="M12 3c.8 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2.8 1.6-4.2 2.2-6.4C10.6 8 11.5 9 12 10c.8-2 .5-4.6 0-7z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.5A2.5 2.5 0 0 0 8 10.5M16 6h2.5A2.5 2.5 0 0 1 16 10.5M12 13v4M8.5 20.5h7"/>',
  shirt: '<path d="M8.5 4L12 6l3.5-2 4.5 3.2-2.2 3.6H16V20H8v-9.2H6.2L4 7.2z"/>', sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  cart: '<path d="M3 4h2.5l2.2 10.5h10l2-7.5H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>', chev: '<path d="M9 5l7 7-7 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', ruler: '<path d="M4 16L16 4l4 4L8 20z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const evIcon = { fast_start: ['flame', ''], fast_end: ['check', ''], meal: ['food', 'food'], water: ['water', 'water'], workout: ['dumbbell', 'move'], weight: ['scale', 'body'], hunger: ['flame', 'move'] };

// ---------------- storage ----------------
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return L.normalize(s); } catch {} return L.emptyState(); }
const keep = () => localStorage.setItem(KEY, JSON.stringify(S));
let lastCoins = null;
/** Saves, dates newly earned badges and says what was won (carrots, badges). */
function save() {
  if (S.profile && TX) {
    const earned = Wd.earnedBadges(S), fresh = Wd.BADGES.filter((b) => earned.has(b.id) && !(S.badgeDates || {})[b.id]);
    if (fresh.length) { S.badgeDates = { ...(S.badgeDates || {}) }; for (const b of fresh) S.badgeDates[b.id] = Date.now(); }
    const c = Wd.coins(S), won = lastCoins != null && c > lastCoins ? c - lastCoins : 0; lastCoins = c;
    const msg = [won ? `+${won} ${t('carrots').toLowerCase()}` : '', ...fresh.map((b) => `${b.emoji} ${badgeName(b)}`)].filter(Boolean).join(', ');
    if (msg) setTimeout(() => toast(msg), 50);
  }
  keep(); render();
}
navigator.storage?.persist?.();

async function data(name) { return (await fetch(`data/${name}.json`)).json(); }
async function foods() { if (!FOODS) { FOODS = [...await data('foods'), ...S.food.mine.map(mineFood)]; FMAP = Object.fromEntries(FOODS.map((f) => [f.id, f])); } return FOODS; }
async function exs() { if (!EXS) { EXS = await data('exercises'); EXMAP = Object.fromEntries(EXS.map((e) => [e.id, e])); } return EXS; }
const mineFood = (e) => ({ id: e[0], en: e[1], pt: e[1], k: e[3] / e[2] * 100, p: e[4] / e[2] * 100, c: e[5] / e[2] * 100, f: e[6] / e[2] * 100, u: 'g', ug: 100 });
const foodName = (f) => (lang() === 'pt' ? f.pt : f.en) || f.en;
const entryName = (e) => { const f = FMAP?.[e[0]]; return f ? foodName(f) : e[1]; };
const exName = (id) => { const e = EXMAP?.[id]; return e ? (lang() === 'pt' ? e.pt : e.en) : id.replace(/_/g, ' '); };
const muscleName = (m) => STAGES?.[lang()].muscles?.[m] || m;
const GEAR_PT = { bands: 'Elásticos', barbell: 'Barra', 'body only': 'Peso do corpo', cable: 'Cabo', dumbbell: 'Halteres', 'e-z curl bar': 'Barra EZ', 'exercise ball': 'Bola de exercício', 'foam roll': 'Rolo de espuma', kettlebells: 'Kettlebells', machine: 'Máquina', 'medicine ball': 'Bola medicinal', other: 'Outro' };
const gearName = (g) => (lang() === 'pt' ? GEAR_PT[g] || g : g.charAt(0).toUpperCase() + g.slice(1));
const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const maxFast = () => S.settings.maxFastMin || 2880;
const goalOf = () => S.profile?.mainGoal || 'HEALTH', expOf = () => S.profile?.experience || 'NEW';
const curW = () => S.workouts.find((w) => w.end == null);
const cavyName = () => S.profile?.cavyName || 'Bolota';

// ---------------- the cavy, wearing the wardrobe ----------------
const cavy = (mood = 'calm', wear = S.wear, scene = true) => Wd.cavySvg({ fur: S.profile?.fur, wear, tints: S.settings.tints || {}, mood, scene });
const itemName = (it) => tx('item_names')[Wd.ITEMS.indexOf(it)] || it.id;
const badgeName = (b) => tx('badge_names')[Wd.BADGES.indexOf(b)] || b.id;

// ---------------- dialogs ----------------
const dlg = document.getElementById('dlg');
function ask(html, onSave, opts = {}) {
  dlg.innerHTML = `<form method="dialog" class="sheet">${html}<div class="row end wrap">
    ${opts.del ? `<button type="button" class="text danger" data-x="del">${t('del')}</button><span class="grow"></span>` : ''}
    <button type="button" class="text" data-x="cancel">${opts.cancelText || t('cancel')}</button>
    ${onSave ? `<button class="fill" value="ok">${opts.okText || t('save')}</button>` : ''}</div></form>`;
  const f = dlg.querySelector('form');
  f.onsubmit = (e) => { e.preventDefault(); if (onSave && onSave(Object.fromEntries(new FormData(f)), f) !== false) dlg.close(); };
  f.querySelector('[data-x=cancel]').onclick = () => { dlg.close(); opts.onCancel?.(); };
  f.querySelector('[data-x=del]')?.addEventListener('click', () => { if (confirm(t('delete_ask'))) { opts.del(); dlg.close(); } });
  dlg.showModal();
  opts.ready?.(f);
}
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3500); }

// ---------------- the 24 h dial ----------------
const DAYMIN = 1440;
/** Clock angle of a moment: 00:00 at the top, clockwise. */
const ang = (ms) => { const d = new Date(ms); return ((d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) / DAYMIN) * 2 * Math.PI - Math.PI / 2; };
const pt = (a, r) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
function arc(from, to, r, cls, colour, op = 1) {
  if (to - from <= 0) return '';
  if (to - from >= DAYMIN * L.MIN - L.MIN) return `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${colour}" stroke-width="14" opacity="${op}" class="${cls}"/>`;
  const a0 = ang(from), a1 = ang(to), [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r), large = (to - from) / L.MIN > DAYMIN / 2 ? 1 : 0;
  return `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${colour}" stroke-width="14" stroke-linecap="round" opacity="${op}" class="${cls}"/>`;
}
function dialSvg(now) {
  const f = L.activeFast(S), win = B.windowMin(S.goalMin) * L.MIN, food = 'var(--food)';
  let bands = '';
  if (f) {
    const m = L.lenMin(f, now), col = STAGES?.color[L.stageAt(m)] || 'var(--pri)', goalAt = f.start + f.goalMin * L.MIN, from = Math.max(f.start, now - (DAYMIN - 1) * L.MIN);
    bands += arc(from, now, 88, 'done', col) + arc(now, Math.min(goalAt, from + DAYMIN * L.MIN), 88, 'left', col, 0.32);
    if (win && goalAt > now) bands += arc(goalAt, Math.min(goalAt + win, now + DAYMIN * L.MIN - (goalAt - now)), 88, 'win', food, 0.6);
  } else {
    const last = S.fasts.filter((x) => x.end != null).sort((a, b) => b.end - a.end)[0];
    if (last && win) bands += arc(last.end, last.end + win, 88, 'win', food, 0.7);
  }
  let ticks = '';
  for (let h = 0; h < 24; h++) { if (h % 6 === 0) continue; const a = (h / 24) * 2 * Math.PI - Math.PI / 2, [x0, y0] = pt(a, h % 6 ? 77 : 74), [x1, y1] = pt(a, 79); ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" class="tick" stroke-width="${h % 6 ? 1 : 2}"/>`; }
  const labels = [0, 6, 12, 18].map((h) => { const [x, y] = pt((h / 24) * 2 * Math.PI - Math.PI / 2, 64); return `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle">${h}</text>`; }).join('');
  const dots = B.dayEvents(S, now - DAYMIN * L.MIN, now).filter((e) => ['meal', 'water', 'workout'].includes(e.k)).map((e) => {
    const [x, y] = pt(ang(e.at), 88), c = { meal: 'var(--food)', water: 'var(--water)', workout: 'var(--move)' }[e.k];
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${c}" stroke="var(--card)" stroke-width="2"/>`;
  }).join('');
  const [nx, ny] = pt(ang(now), 88);
  return `<svg viewBox="0 0 200 200" class="ring" role="img" aria-label="${esc(tx('dial_title') || 'Dial')}"><circle cx="100" cy="100" r="88" fill="none" class="track" stroke-width="14"/>${bands}${ticks}${labels}${dots}<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="6" class="nowdot"/></svg>`;
}

// ---------------- Hoje ----------------
function todayView(now) {
  const f = L.activeFast(S), st = STAGES?.[lang()];
  let head;
  if (f) {
    const m = L.lenMin(f, now), i = L.stageAt(m), col = STAGES?.color[i] || 'var(--pri)', ni = i + 1 < L.STAGE_FROM.length ? i + 1 : null;
    head = `<div class="muted">${t('fasting')}, ${t('goal').toLowerCase()} ${fmtGoal(f.goalMin)}</div>
      <div class="timer" data-since="${f.start}">${L.clock(now - f.start)}</div>
      <div class="muted">${m >= f.goalMin ? t('goal_reached') : t('to_go', L.hm(f.goalMin - m))}</div>
      <button class="stagechip" style="--c:${col}" data-act="info" data-i="${i}">${esc(st?.names[i] || '')}${icon('chev')}</button>
      ${ni != null ? `<p class="muted small">${t('next_stage', esc(st?.names[ni] || ''), L.hm(L.STAGE_FROM[ni] - m))}</p>` : ''}
      <p class="muted small">${t('started', dtF(f.start))}. <a href="#" data-act="edit-start">${t('edit_start')}</a></p>
      <div class="actions"><button class="tonal" data-act="hungry">${icon('flame')}${esc(tx('hungry'))}</button><button class="tonal" data-act="eat">${icon('food')}${t('eat_now')}</button>
      <button class="fill wide big-btn" data-act="end-fast">${t('end_fast')}</button></div>`;
  } else {
    const last = S.fasts.filter((x) => x.end != null).sort((a, b) => b.end - a.end)[0], win = B.windowMin(S.goalMin);
    const winEnd = last && win ? last.end + win * L.MIN : null;
    head = `<div class="muted">${t('next_fast', fmtGoal(S.goalMin))}</div>
      <div class="timer" ${last ? `data-since="${last.end}"` : ''}>${last ? L.clock(now - last.end) : '0:00:00'}</div>
      <div class="muted">${last ? t('since_last') : ''}</div>
      ${winEnd ? `<p class="small">${winEnd > now ? t('window_closes', timeF(winEnd)) : t('window_over')}</p>` : ''}
      <div class="chips center">${[12, 14, 16, 18, 20, 24, 36, 48].filter((h) => h * 60 <= maxFast()).map((h) => `<button class="chip ${S.goalMin === h * 60 ? 'on' : ''}" data-act="goal" data-h="${h}">${h}h</button>`).join('')}</div>
      <div class="actions"><button class="tonal" data-act="eat">${icon('food')}${t('eat_now')}</button><button class="fill big-btn" data-act="start-fast">${t('start_fast')}</button></div>`;
  }
  const hour = new Date(now).getHours(), mood = f ? (L.lenMin(f, now) >= f.goalMin ? 'happy' : 'calm') : hour >= 23 || hour < 6 ? 'sleepy' : 'calm';
  return `<section class="card dialcard"><div class="dial">${dialSvg(now)}<div class="face">${cavy(mood)}</div></div>${head}</section>
    ${tilesView(now)}${coachCard(now)}${forYouCard(now)}${foodTodayCard(now)}${workoutCard(now)}${dayCard(now)}`;
}
function tilesView(now) {
  const water = L.waterOn(S, L.dayKey(now)), goal = L.waterTarget(S), kg = L.currentKg(S), kcal = L.mealTotals(S.meals.filter((m) => L.dayKey(m.at) === L.dayKey(now))).k, w = curW();
  return `<div class="tiles">
    <button class="tile" data-act="drink" aria-label="${t('water')} +${L.glassMl(S)} ml"><span class="badge-ic water">${icon('water')}</span><b>${num(water / 1000, 1)} L</b><span class="minibar"><i style="width:${Math.min(100, water / goal * 100)}%"></i></span><span class="muted">${t('water')}</span></button>
    <button class="tile" data-act="log-weight"><span class="badge-ic body">${icon('scale')}</span><b>${kg ? num(kg) : '–'}</b><span class="muted">${t('weight')}</span></button>
    <button class="tile" data-act="eat"><span class="badge-ic food">${icon('food')}</span><b>${Math.round(kcal)}</b><span class="muted">${t('kcal')}</span></button>
    <button class="tile" data-act="${w ? 'open-workout' : 'open-maker'}"><span class="badge-ic move">${icon('dumbbell')}</span><b>${w ? `<span data-since="${w.start}">${L.clock(now - w.start)}</span>` : '+'}</b><span class="muted">${t('workout')}</span></button></div>`;
}
function coachCard(now) {
  const g = B.coachSuggestion(S, now); if (g == null) return '';
  return `<section class="card"><div class="head"><span class="badge-ic">${icon('spark')}</span><h3>${esc(tx('coach_title', cavyName()))}</h3></div>
    <p>${esc(tx(g > S.goalMin ? 'coach_up' : 'coach_down', fmtGoal(g)))}</p>
    <div class="row"><button class="text" data-act="coach-no">${esc(tx('not_now'))}</button><span class="grow"></span><button class="fill" data-act="coach-yes" data-g="${g}">${esc(tx('accept'))}</button></div></section>`;
}
/** Advice from the app's brains: meal timing, the exercise tip, patterns in the history and the day's tip. */
function adviceList(now) {
  const out = [];
  for (const m of B.mealTips(S, now)) out.push({ late: () => tx('mt_late', m.a, fmtGoal(m.b)), unused: () => tx('mt_unused', m.a, fmtGoal(m.b)), first: () => tx('mt_first', hhmm(m.a), hhmm(m.b)), start: () => tx('mt_start', m.a), snacks: () => tx('mt_snacks', m.a) }[m.k]());
  for (const i of B.insights(S)) out.push({ start: () => tx('ins_start', i.e, i.l), hunger: () => tx('ins_hunger', hhmm(i.hour * 60)), energy: () => tx(i.longBetter ? 'ins_energy_long' : 'ins_energy_short'), weight: () => tx(i.perWeek <= 0 ? 'ins_weight_down' : 'ins_weight_up', num(Math.abs(i.perWeek))) }[i.k]());
  out.push(tx(B.exerciseTip(S, now)));
  const tips = TX?.[lang()]?.[{ LOSE_WEIGHT: 'tips_lose', MUSCLE: 'tips_muscle', DISCIPLINE: 'tips_discipline' }[goalOf()] || 'tips_health'] || [];
  if (tips.length) out.push(tips[Math.floor(now / L.DAY) % tips.length]);
  return out.filter(Boolean);
}
function forYouCard(now) {
  const list = adviceList(now); if (!list.length) return '';
  return `<section class="card"><div class="head"><span class="badge-ic">${icon('spark')}</span><h3>${t('for_you')}</h3></div>
    ${list.slice(0, 3).map((x) => `<div class="tip">${icon('info')}<p>${esc(x)}</p></div>`).join('')}</section>`;
}
function kcalRing(k, goal) {
  const r = 40, c = 2 * Math.PI * r, p = goal ? Math.min(1, k / goal) : 0;
  return `<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="${r}" fill="none" class="ringtrack" stroke-width="9"/>
    <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--food)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 48 48)"/>
    <text x="48" y="50" text-anchor="middle">${Math.round(k)}</text><text x="48" y="65" text-anchor="middle" class="s">kcal</text></svg>`;
}
function foodTodayCard(now) {
  const ms = S.meals.filter((m) => L.dayKey(m.at) === L.dayKey(now)).sort((a, b) => a.at - b.at), tg = L.foodTargets(S, now), tot = L.mealTotals(ms);
  const macro = (k, v, g) => `<div class="macro"><span>${t(k)}</span><div class="bar food"><i style="width:${g ? Math.min(100, v / g * 100) : 0}%"></i></div><b class="num">${Math.round(v)}${g ? `/${g}` : ''} g</b></div>`;
  return `<section class="card"><div class="head"><span class="badge-ic food">${icon('food')}</span><h3>${t('food_today')}</h3><button class="icon-btn" data-act="food-setup" aria-label="${t('food_setup')}">${icon('sliders')}</button></div>
    <div class="ringstat">${kcalRing(tot.k, tg?.kcal)}<div class="stack grow">
      <b>${tg ? (tot.k <= tg.kcal ? t('kcal_left', Math.round(tg.kcal - tot.k)) : t('kcal_over', Math.round(tot.k - tg.kcal))) : `${Math.round(tot.k)} kcal`}</b>
      ${tg ? `<span class="muted small">${t('of_kcal', Math.round(tot.k), tg.kcal)}</span>` : `<a href="#" data-act="food-setup">${t('food_setup')}</a>`}</div></div>
    ${macro('protein', tot.p, tg?.p)}${macro('carbs', tot.c, tg?.c)}${macro('fat', tot.f, tg?.f)}
    <div>${ms.length ? ms.map((m) => `<button class="line" data-act="edit-meal" data-id="${m.id}"><span class="ev food">${icon('food')}</span><span class="grow">${esc(m.foods?.map(entryName).join(', ') || m.note || t('meal'))}<span class="sub">${timeF(m.at)}</span></span><b class="num">${Math.round(L.mealTotals([m]).k)}</b></button>`).join('') : `<p class="muted">${t('no_meals')}</p>`}</div>
    ${nextPlanned(now)}
    <div class="row"><button class="fill grow" data-act="eat">${icon('plus')}${t('add_food')}</button><button class="tonal" data-act="quick-kcal">${t('quick_kcal')}</button></div>
    <button class="text" data-act="open-plan">${icon('calendar')}${t('meal_plan')}</button></section>`;
}
function nextPlanned(now) {
  if (!MEALS) { if (S.food.plan?.length) mealData().then(render); return ''; }
  const today = L.dayKey(now), i = (S.food.plan || []).findIndex((q) => q[0] === today && !q[5] && !q[4]); if (i < 0) return '';
  const q = S.food.plan[i], o = planOptions().find((x) => x.key === q[2]); if (!o) return '';
  return `<h4>${t('next_planned')}</h4><button class="line" data-act="plan-meal" data-i="${i}">${photo(q[2])}<span class="grow"><span class="sub">${esc(slotName(q[1]))}</span><b>${esc(o.name)}</b><span class="sub">${Math.round(M.optionK(o) * q[3])} kcal</span></span>${icon('chev')}</button>`;
}
let sugCache = null;
/** Today's suggested workout from the maker (redone when workouts change or the day turns). */
function suggestedPlan(now) {
  if (!EXS) { exs().then(render); return null; }
  const key = `${L.dayKey(now)}|${S.workouts.length}|${S.settings.webPlace}|${expOf()}`;
  if (sugCache?.key !== key) sugCache = { key, plan: K.generate(EXS, makerReq(), goalOf(), expOf(), S.workouts, S.settings.favs || [], now, L.startOfDay(now) / 1000) };
  return sugCache.plan;
}
const focusName = (f) => plain((TX?.[lang()]?.focuses || [])[['AUTO', 'FULL', 'UPPER', 'LOWER', 'PUSH', 'PULL', 'LEGS'].indexOf(f)] || f);
function workoutCard(now) {
  const w = curW();
  if (w) return `<section class="card tap" data-act="open-workout"><div class="head"><span class="badge-ic move">${icon('dumbbell')}</span><h3>${t('workout_now')}</h3><b class="num" data-since="${w.start}">${L.clock(now - w.start)}</b></div>
    <p class="muted">${esc(w.steps.map((s) => exName(s.ex)).slice(0, 4).join(', '))}</p><button class="fill">${t('continue')}</button></section>`;
  const p = suggestedPlan(now);
  return `<section class="card"><div class="head"><span class="badge-ic move">${icon('dumbbell')}</span><h3>${t('suggested')}</h3><span class="muted">${p ? t('min_n', p.minutes) : ''}</span></div>
    ${p && p.steps.length ? `<p><b>${esc(focusName(p.focus))}</b></p><p class="muted small">${esc(tx('why_' + p.why, focusName(p.focus)))}</p>
      <p class="small">${esc(p.steps.filter((s) => s.kind === 'main').map((s) => exName(s.ex)).join(', '))}</p>` : ''}
    <div class="row wrap"><button class="fill grow" data-act="start-suggested">${t('start_this')}</button><button class="tonal" data-act="open-maker">${t('make_it')}</button></div>
    <button class="text" data-act="log-activity">${icon('plus')}${t('log_activity')}</button></section>`;
}
function evLine(e) {
  const [ic, cls] = evIcon[e.k] || ['clock', ''];
  const text = {
    fast_start: () => tx('tl_fast_start'), fast_end: () => `${tx('tl_fast_end')}, ${L.hm(L.lenMin(e.ref))}${L.reachedGoal(e.ref) ? `, ${tx('tl_goal_ok')}` : ''}`,
    meal: () => e.ref.foods?.map(entryName).join(', ') || e.ref.note || t('meal_k', Math.round(L.mealTotals([e.ref]).k)),
    water: () => t('water_n', e.ref.reduce((a, d) => a + d.ml, 0)), workout: () => `${e.ref.name || t('activities')[e.ref.activity] || t('workout')}, ${L.hm((e.ref.end - e.ref.start) / L.MIN)}`,
    weight: () => `${tx('tl_weigh')}, ${num(e.ref.kg)} kg`, hunger: () => t('hunger_k'),
  }[e.k]();
  const act = { meal: `data-act="edit-meal" data-id="${e.ref.id}"`, water: `data-act="edit-drink" data-id="${e.ref?.[0]?.id}"`, weight: `data-act="edit-weight" data-at="${e.ref.at}"`,
    fast_start: `data-act="edit-fast" data-id="${e.ref.id}"`, fast_end: `data-act="edit-fast" data-id="${e.ref.id}"`, workout: `data-act="edit-workout" data-id="${e.ref.id}"` }[e.k];
  const inner = `<span class="ev ${cls}">${icon(ic)}</span><span class="grow">${esc(text)}</span><span class="muted num">${timeF(e.at)}</span>`;
  return act ? `<button class="line" ${act}>${inner}</button>` : `<div class="line">${inner}</div>`;
}
function dayCard(now) {
  const ev = B.dayEvents(S, L.startOfDay(now), now + 1).reverse();
  return `<section class="card"><div class="head"><span class="badge-ic">${icon('clock')}</span><h3>${t('your_day')}</h3></div>
    <div>${ev.length ? ev.map(evLine).join('') : `<p class="muted">${esc(tx('tl_nothing'))}</p>`}</div></section>`;
}

// ---------------- Progresso ----------------
function progressView(now) {
  const segs = [['fasts', t('fasts')], ['body', t('body')], ['training', t('training')], ['days', t('days_tab')]];
  const head = `<div class="seg" role="tablist">${segs.map(([k, n]) => `<button role="tab" aria-selected="${sub === k}" class="${sub === k ? 'on' : ''}" data-act="sub" data-k="${k}">${n}</button>`).join('')}</div>`;
  return head + { fasts: fastsView, body: bodyView, training: trainingView, days: daysView }[sub](now);
}
function more(key, list, n, row) {
  const open = showAll[key];
  return list.slice(0, open ? list.length : n).map(row).join('') + (list.length > n ? `<button class="text" data-act="more" data-k="${key}">${open ? t('show_less') : t('show_all')}</button>` : '');
}
function fastsView(now) {
  const st = B.fastStats(S, now), cs = B.coachStatus(S, now), done = S.fasts.filter((f) => f.end != null).sort((a, b) => b.start - a.start);
  const csText = { off: () => tx('cs_off'), none: () => tx('cs_no_fasts', cavyName()), struggled: () => tx('cs_struggled'), max: () => tx('cs_at_max', fmtGoal(S.goalMin)),
    wait: () => tx('cs_wait', dateF(cs.until)), building: () => tx('cs_building', cs.good, fmtGoal(S.goalMin), fmtGoal(cs.next)) }[cs.k]();
  const stat = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
  const r = B.weekRecap(S, now), hours = B.hungerByHour(S), hmax = Math.max(...hours);
  const recap = r.fasts || r.workouts || r.waterDays ? [tx('rc_fasts', r.fasts, r.goals), r.longest ? tx('rc_longest', L.hm(r.longest)) : '', r.workouts ? tx('rc_workouts', r.workouts, L.hm(r.workoutMin)) : '',
    r.waterDays ? tx('rc_water', r.waterDays) : '', r.weight != null ? tx('rc_weight', `${r.weight > 0 ? '+' : ''}${num(r.weight)} kg`) : ''].filter(Boolean) : [tx('rc_none')];
  const ins = B.insights(S).map((i) => ({ start: () => tx('ins_start', i.e, i.l), hunger: () => tx('ins_hunger', hhmm(i.hour * 60)), energy: () => tx(i.longBetter ? 'ins_energy_long' : 'ins_energy_short'), weight: () => tx(i.perWeek <= 0 ? 'ins_weight_down' : 'ins_weight_up', num(Math.abs(i.perWeek))) }[i.k]()));
  return `<section class="card"><div class="stats">${stat(st.count, t('count'))}${stat(st.count ? L.hm(st.avg) : '–', t('average'))}${stat(st.count ? L.hm(st.longest) : '–', t('longest'))}
      ${stat(`${st.pct}%`, t('pct_goal'))}${stat(st.streak, t('streak'))}${stat(st.best, t('best_streak'))}</div></section>
    <section class="card"><div class="head"><span class="badge-ic">${icon('spark')}</span><h3>${esc(tx('cs_title', cavyName()))}</h3></div><p>${esc(csText)}</p></section>
    ${calendarCard(now)}
    ${hmax > 0 ? `<section class="card"><h3>${t('hunger_hours')}</h3><svg viewBox="0 0 240 70" class="chart bars" role="img">${hours.map((v, h) => `<rect x="${h * 10 + 1}" y="${60 - v / hmax * 52}" width="8" height="${Math.max(1, v / hmax * 52)}" rx="2" class="${v ? '' : 'lo'}"/>`).join('')}
      ${[0, 6, 12, 18].map((h) => `<text x="${h * 10 + 1}" y="69">${h}</text>`).join('')}</svg></section>` : ''}
    ${ins.length ? `<section class="card"><h3>${t('for_you')}</h3>${ins.map((x) => `<div class="tip">${icon('info')}<p>${esc(x)}</p></div>`).join('')}</section>` : ''}
    <section class="card"><h3>${esc(tx('rc_title'))}</h3>${recap.map((x) => `<p>${esc(x)}</p>`).join('')}</section>
    <section class="card"><h3>${t('fasts')}</h3>${done.length ? more('fasts', done, 10, (f) => `<button class="line" data-act="edit-fast" data-id="${f.id}"><span class="ev">${icon(L.reachedGoal(f) ? 'check' : 'flame')}</span><span class="grow">${dtF(f.start)}<span class="sub">${t('goal')} ${fmtGoal(f.goalMin)}${f.hunger ? `, ${tx('rate_hunger')} ${f.hunger}/5` : ''}</span></span><b class="num">${L.hm(L.lenMin(f))}</b></button>`) : `<p class="muted">${t('none_yet')}</p>`}</section>`;
}
function calendarCard(now) {
  const base = calMonth ?? new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1).getTime(), d0 = new Date(base), y = d0.getFullYear(), mo = d0.getMonth();
  const days = new Date(y, mo + 1, 0).getDate(), lead = (d0.getDay() + 6) % 7, marks = {};
  for (const f of S.fasts.filter((x) => x.end != null)) { const k = L.dayKey(f.end); marks[k] = marks[k] === 'hit' || L.reachedGoal(f) ? 'hit' : 'short'; }
  const wd = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'narrow' }));
  const cells = [...wd.map((w) => `<span class="wd">${w}</span>`), ...Array(lead).fill('<span></span>'), ...[...Array(days)].map((_, i) => { const k = L.dayKey(new Date(y, mo, i + 1).getTime()); return `<span class="${marks[k] || ''} ${k === L.dayKey(now) ? 'today' : ''}">${i + 1}</span>`; })];
  return `<section class="card"><div class="head"><span class="badge-ic">${icon('calendar')}</span><h3>${d0.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</h3>
    <button class="icon-btn" data-act="cal" data-d="-1" aria-label="‹">${icon('back')}</button><button class="icon-btn" data-act="cal" data-d="1" aria-label="›">${icon('chev')}</button></div><div class="cal">${cells.join('')}</div></section>`;
}
/** Weight: raw weigh-ins as dots, the smoothed trend as a line, the target dashed, the forecast dotted to its date. */
function weightChart(ws, target, fc) {
  const W = 320, H = 170, P = 30, tr = B.weightTrend(ws), end = fc?.date && fc.date < ws.at(-1).at + 400 * L.DAY ? fc.date : ws.at(-1).at;
  const xs = [ws[0].at, end], ys = [...ws.map((w) => w.kg), ...(target ? [target] : [])];
  let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1) { hi += 0.5; lo -= 0.5; }
  const X = (x) => P + (x - xs[0]) / Math.max(1, xs[1] - xs[0]) * (W - P - 8), Y = (y) => 10 + (hi - y) / (hi - lo) * (H - 34);
  const line = tr.map(([at, kg], i) => `${i ? 'L' : 'M'}${X(at).toFixed(1)} ${Y(kg).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${t('weight')}">
    <text x="2" y="${Y(hi) + 4}">${num(hi)}</text><text x="2" y="${Y(lo) + 4}">${num(lo)}</text><text x="${P}" y="${H - 6}">${axisF(xs[0], xs[1] - xs[0])}</text><text x="${W - 8}" y="${H - 6}" text-anchor="end">${axisF(xs[1], xs[1] - xs[0])}</text>
    ${target ? `<line x1="${P}" x2="${W - 8}" y1="${Y(target)}" y2="${Y(target)}" class="goal"/>` : ''}
    ${ws.map((w) => `<circle cx="${X(w.at).toFixed(1)}" cy="${Y(w.kg).toFixed(1)}" r="2.5" class="raw"/>`).join('')}<path d="${line}" class="ln"/>
    ${fc?.date && end === fc.date ? `<path d="M${X(fc.fromAt).toFixed(1)} ${Y(fc.fromKg).toFixed(1)}L${X(fc.date).toFixed(1)} ${Y(fc.target).toFixed(1)}" class="fc"/>` : ''}</svg>`;
}
function bodyView(now) {
  const w = L.sortedWeights(S), kg = L.currentKg(S), h = S.profile?.heightCm, tgt = S.profile?.targetKg, wi = S.settings.whatIf || [], fc = B.forecast(S, now, wi), ch = L.weightChange(S);
  const fcText = fc ? (fc.date ? [tx('forecast_date', num(fc.target), dateF(fc.date)), fc.lo && fc.hi ? tx('forecast_range', dateF(Math.min(fc.lo, fc.hi)), dateF(Math.max(fc.lo, fc.hi))) : '', tx('forecast_pace', `${fc.perWeek > 0 ? '+' : ''}${num(fc.perWeek, 2)}`), (TX?.[lang()]?.forecast_sure || [])[fc.sure]].filter(Boolean) : [tx('forecast_wrong_way', num(fc.target))]) : [];
  const goal = L.waterTarget(S), days = [...Array(14)].map((_, i) => { const d = new Date(L.startOfDay(now)); d.setDate(d.getDate() - 13 + i); return d.getTime(); }), wmax = Math.max(goal, ...days.map((d) => L.waterOn(S, L.dayKey(d))));
  const ms = [...S.measures].sort((a, b) => b.at - a.at);
  return `<section class="card"><div class="head"><span class="badge-ic body">${icon('scale')}</span><h3>${t('weight')}</h3><button class="fill" data-act="log-weight">${t('log_weight')}</button></div>
      <b class="timer" style="font-size:36px">${kg ? `${num(kg)} kg` : t('no_weight')}</b>
      <p class="muted">${[ch != null ? t('change', `${ch > 0 ? '+' : ''}${num(ch)}`) : '', kg && h ? t('bmi', num(L.bmi(kg, h))) : '', tgt ? t('target', num(tgt)) : '', tgt && kg ? t('to_target', num(Math.abs(kg - tgt))) : ''].filter(Boolean).join('. ')}</p>
      ${w.length >= 2 ? weightChart(w, tgt, fc) : ''}
      ${fcText.map((x) => `<p class="small">${esc(x)}</p>`).join('')}
      ${fc ? `<h4>${esc(tx('forecast_what_if'))}</h4><div class="chips">${(TX?.[lang()]?.what_ifs || []).map((x, i) => { const k = B.WHAT_IFS?.[i] ?? ['longer', 'workout', 'less'][i]; return `<label class="chk"><input type="checkbox" data-act="whatif" data-k="${k}" ${wi.includes(k) ? 'checked' : ''}> ${esc(x)}</label>`; }).join('')}</div>
        <p class="muted small">${esc(tx('forecast_note'))}</p>` : ''}</section>
    <section class="card"><h3>${t('weigh_ins')}</h3>${w.length ? more('weights', [...w].reverse(), 8, (x) => `<button class="line" data-act="edit-weight" data-at="${x.at}"><span class="grow">${dtF(x.at)}</span><b class="num">${num(x.kg)} kg</b></button>`) : `<p class="muted">${t('none_yet')}</p>`}</section>
    <section class="card"><div class="head"><span class="badge-ic body">${icon('ruler')}</span><h3>${t('measures')}</h3><button class="tonal" data-act="log-measure">${icon('plus')}${t('add')}</button></div>
      ${ms.length ? more('measures', ms, 6, (m) => `<button class="line" data-act="edit-measure" data-id="${m.id}"><span class="grow">${esc(t('parts')[m.p] || m.p)}<span class="sub">${dateF(m.at)}</span></span><b class="num">${num(m.cm)} cm</b></button>`) : `<p class="muted">${t('none_yet')}</p>`}</section>
    <section class="card"><div class="head"><span class="badge-ic water">${icon('water')}</span><h3>${t('water14')}</h3></div>
      <svg viewBox="0 0 280 90" class="chart" role="img">${days.map((d, i) => { const v = L.waterOn(S, L.dayKey(d)), hgt = v / wmax * 70; return `<rect x="${i * 20 + 2}" y="${76 - hgt}" width="15" height="${Math.max(1, hgt)}" rx="3" fill="var(--water)" opacity="${v >= goal ? 1 : 0.45}"/>`; }).join('')}
      <line x1="0" x2="280" y1="${76 - goal / wmax * 70}" y2="${76 - goal / wmax * 70}" class="goal"/><text x="2" y="88">${dateF(days[0])}</text><text x="278" y="88" text-anchor="end">${dateF(days[13])}</text></svg></section>`;
}
function trainingView(now) {
  if (!EXS) { exs().then(render); return '<p class="muted">…</p>'; }
  const rec = K.recovery(S.workouts, EXMAP, now), wk = K.setsIn(S.workouts, EXMAP, K.mondayOf(now)), target = K.weeklyTarget(expOf()), recs = K.records(S.workouts);
  const tired = K.MUSCLES.filter((m) => rec[m].ready < 1).sort((a, b) => rec[a].ready - rec[b].ready), trained = Object.keys(wk).sort((a, b) => wk[b] - wk[a]);
  const ws = S.workouts.filter((w) => w.end != null && B.counts(w)).sort((a, b) => b.start - a.start);
  return `<section class="card"><div class="head"><span class="badge-ic move">${icon('dumbbell')}</span><h3>${t('recovery')}</h3></div>
      ${tired.length ? tired.map((m) => `<div class="muscle"><span>${esc(muscleName(m))}</span><div class="bar move"><i style="width:${rec[m].ready * 100}%"></i></div><span class="muted small">${rec[m].left} h</span></div>`).join('') : `<p class="muted">${t('all_ready')}</p>`}</section>
    <section class="card"><h3>${t('sets_week')}</h3>${trained.length ? trained.map((m) => `<div class="muscle"><span>${esc(muscleName(m))}</span><div class="bar"><i style="width:${Math.min(100, wk[m] / target * 100)}%"></i></div><span class="num small">${num(wk[m], 0)}/${target}</span></div>`).join('') : `<p class="muted">${t('none_yet')}</p>`}</section>
    <section class="card"><div class="head"><span class="badge-ic">${icon('trophy')}</span><h3>${t('records')}</h3></div>
      ${Object.keys(recs).length ? more('records', Object.entries(recs).sort((a, b) => b[1].at - a[1].at), 8, ([id, r]) => `<div class="line"><span class="grow">${esc(exName(id))}<span class="sub">${dateF(r.at)}</span></span><b class="num">${r.set.kg ? `${num(r.set.kg)} kg × ` : ''}${r.set.r}</b></div>`) : `<p class="muted">${t('none_yet')}</p>`}</section>
    <section class="card"><div class="head"><h3>${t('history')}</h3><button class="tonal" data-act="open-library">${t('library')}</button></div>
      ${ws.length ? more('workouts', ws, 8, (w) => `<button class="line" data-act="edit-workout" data-id="${w.id}"><span class="ev move">${icon('dumbbell')}</span><span class="grow">${esc(w.name || t('activities')[w.activity] || w.activity)}<span class="sub">${dtF(w.start)}</span></span><b class="num">${L.hm((w.end - w.start) / L.MIN)}</b></button>`) : `<p class="muted">${t('no_workouts')}</p>`}</section>`;
}
function daysView(now) {
  const d = dayView ?? L.startOfDay(now), ev = B.dayEvents(S, d, d + L.DAY), kcal = L.mealTotals(S.meals.filter((m) => L.dayKey(m.at) === L.dayKey(d))).k, water = L.waterOn(S, L.dayKey(d));
  const label = L.dayKey(d) === L.dayKey(now) ? t('today') : L.dayKey(d) === L.dayKey(now - L.DAY) ? t('yesterday') : dayF(d);
  return `<section class="card"><div class="head"><button class="icon-btn" data-act="day" data-d="-1" aria-label="‹">${icon('back')}</button><h3 class="center">${esc(label)}</h3>
      <button class="icon-btn" data-act="day" data-d="1" aria-label="›" ${L.dayKey(d) === L.dayKey(now) ? 'disabled' : ''}>${icon('chev')}</button></div>
      <div class="stats"><div class="stat"><b>${Math.round(kcal)}</b><span>kcal</span></div><div class="stat"><b>${num(water / 1000, 1)} L</b><span>${t('water')}</span></div><div class="stat"><b>${ev.filter((e) => e.k === 'workout').length}</b><span>${t('training')}</span></div></div>
      <div>${ev.length ? ev.map(evLine).join('') : `<p class="muted">${esc(tx('tl_nothing'))}</p>`}</div></section>`;
}

// ---------------- Eu ----------------
function meView() {
  const p = S.profile || {}, lv = L.levelOf(L.xp(S)), earned = TX ? Wd.earnedBadges(S) : new Set();
  const opt = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${String(cur) === k ? 'selected' : ''}>${esc(v)}</option>`).join('');
  return `<section class="card hero"><div class="cavybig">${cavy('happy')}</div><h2>${esc(cavyName())}</h2>
      <button class="text" data-act="level">${t('level', lv.n)}</button><div class="bar wide"><i style="width:${lv.into / lv.need * 100}%"></i></div><p class="muted small">${t('xp', lv.into, lv.need, lv.n + 1)}</p>
      <div class="actions"><button class="tonal" data-act="wardrobe">${icon('shirt')}${t('wardrobe')}</button><button class="tonal" data-act="badges">${icon('trophy')}${t('badges')} ${earned.size}/${Wd.BADGES.length}</button>
      <button class="outline wide" data-act="coin-history">${icon('carrot')}${t('carrots')}: ${TX ? Wd.coins(S) : ''}</button></div></section>
    <form class="card" data-form="profile"><h3>${t('profile')}</h3>
      <label>${t('cavy_name')}<input name="cavyName" value="${esc(p.cavyName || '')}" maxlength="30"></label>
      <label>${t('coat')}<select name="fur">${opt(t('furs'), p.fur)}</select></label>
      <label>${t('main_goal')}<select name="mainGoal">${opt(t('goals'), p.mainGoal)}</select></label>
      <label>${t('experience')}<select name="experience">${opt(t('exps'), p.experience)}</select></label>
      <div class="row"><label class="grow">${t('height')}<input name="heightCm" type="number" inputmode="numeric" min="100" max="250" value="${p.heightCm || ''}"></label>
      <label class="grow">${t('target_kg')}<input name="targetKg" type="number" inputmode="decimal" step="0.1" min="30" max="300" value="${p.targetKg ?? ''}"></label></div>
      <label>${t('usual_start')}<input name="usualStart" type="time" value="${hhmm(p.usualStartMin ?? 1200)}"></label>
      <button class="fill">${t('save')}</button></form>
    <form class="card" data-form="settings"><h3>${t('settings')}</h3><label>${t('language')}<select name="webLang"><option value="en" ${lang() === 'en' ? 'selected' : ''}>English</option><option value="pt" ${lang() === 'pt' ? 'selected' : ''}>Português</option></select></label>
      <div class="row"><label class="grow">${t('water_goal')}<input name="waterTargetMl" type="number" inputmode="numeric" min="500" max="8000" step="50" value="${S.settings.waterTargetMl || ''}"></label>
      <label class="grow">${t('glass_ml')}<input name="glassMl" type="number" inputmode="numeric" min="50" max="1500" step="10" value="${L.glassMl(S)}"></label></div>
      <div class="row"><label class="grow">${t('max_fast')}<input name="maxFastH" type="number" inputmode="numeric" min="12" max="48" value="${maxFast() / 60}"></label>
      <label class="grow">${t('train_days')}<input name="trainDays" type="number" inputmode="numeric" min="1" max="7" value="${S.settings.trainDays || 3}"></label></div>
      <label class="chk"><input type="checkbox" name="autoAdjust" ${S.settings.autoAdjust !== false ? 'checked' : ''}> ${t('coach_auto')}</label>
      <label class="chk"><input type="checkbox" name="screenOnWorkout" ${S.settings.screenOnWorkout !== false ? 'checked' : ''}> ${t('screen_on')}</label>
      <button class="fill">${t('save')}</button></form>
    <section class="card"><div class="head"><span class="badge-ic food">${icon('food')}</span><h3>${t('food_setup')}</h3><button class="tonal" data-act="food-setup">${t('edit')}</button></div>
      <p class="muted">${S.food.profile ? `${t('diets')[S.food.profile.diet] || ''}, ${L.foodTargets(S)?.kcal ?? '–'} kcal` : ''}</p>
      <div class="row wrap"><button class="tonal grow" data-act="plan-prefs">${t('plan_prefs')}</button><button class="tonal grow" data-act="plan-shop">${icon('cart')}${t('shopping')}</button></div></section>
    <section class="card"><h3>${t('backup')}</h3><p class="muted small">${t('backup_note')}</p><div class="row wrap"><button class="fill grow" data-act="export">${t('export')}</button>
      <label class="tonal grow filebtn" tabindex="0">${t('import')}<input type="file" accept=".zip,.json,application/zip,application/json" data-act="import" hidden></label></div></section>
    <section class="card"><h3>${t('install')}</h3><p class="muted small">${t('install_note')}</p></section>
    <section class="card"><h3>${t('credits')}</h3><p class="muted small">${t('credits_text')}</p></section>`;
}

// ---------------- full pages ----------------
const pageHead = (title, extra = '') => `<div class="pagehead"><button class="icon-btn" data-act="close-page" aria-label="${t('back')}">${icon('back')}</button><h2>${esc(title)}</h2>${extra}</div>`;
function infoPage(now) {
  const st = STAGES?.[lang()], f = L.activeFast(S), cur = f ? L.stageAt(L.lenMin(f, now)) : -1, g = (k) => TX?.[lang()]?.[k] || [];
  return pageHead(tx('how_fasting_works')) + `<p class="muted">${esc(tx('info_intro'))}</p>
    ${st.names.map((n, i) => `<section class="card" id="stage${i}" style="border-left:6px solid ${STAGES.color[i]}"><div class="head"><h3>${esc(n)}</h3><span class="muted small">${esc(g('stage_ranges')[i] || '')}</span></div>
      ${i === cur ? `<span class="chip on">${t('stage_now')}</span>` : ''}<p>${esc(st.desc[i])}</p>
      ${[['info_body', 'info_bodies'], ['info_feel', 'info_feels'], ['info_tip', 'info_tips'], ['info_research', 'info_researches']].map(([h, a]) => g(a)[i] ? `<h4>${esc(tx(h))}</h4><p class="small">${esc(g(a)[i])}</p>` : '').join('')}</section>`).join('')}
    <section class="card"><h3>${esc(tx('info_sources'))}</h3>${g('info_source_list').map((s) => `<p class="small muted">${esc(s)}</p>`).join('')}</section>`;
}
let restUntil = 0;
function workoutPage(now) {
  const w = curW(); if (!w) { page = null; return todayView(now); }
  const sets = w.steps.reduce((a, s) => a + s.sets.filter((x) => x.d).length, 0);
  return pageHead(t('workout'), `<b class="num" data-since="${w.start}">${L.clock(now - w.start)}</b>`) + `<p class="muted small">${esc(tx('sets_done', sets, w.steps.length))}</p>
    ${w.steps.map((st, si) => { const best = L.bestSet(S, st.ex, w.id), e = EXMAP?.[st.ex];
      return `<section class="card"><div class="head">${e?.img?.[0] ? `<img class="thumb" src="${IMG + e.img[0]}" alt="" loading="lazy">` : `<span class="badge-ic move">${icon('dumbbell')}</span>`}<h3>${esc(exName(st.ex))}</h3>
        <button class="icon-btn" data-act="ex-info" data-ex="${esc(st.ex)}" aria-label="${t('how')}">${icon('info')}</button><button class="icon-btn danger" data-act="del-step" data-si="${si}" aria-label="${t('del')}">${icon('close')}</button></div>
        ${best ? `<p class="muted small">${t('best', `${num(best.kg)} kg × ${best.r}`)}</p>` : st.timed ? '' : `<p class="muted small">${st.lo}–${st.hi} ${t('reps')}</p>`}
        ${st.sets.map((x, i) => `<div class="set ${x.d ? 'done' : ''} ${x.w ? 'warm' : ''}"><span class="k">${x.w ? t('warm') : i + 1 - st.sets.filter((y, j) => j < i && y.w).length}</span>
          ${st.timed ? '<span></span>' : `<label class="sr">kg<input type="number" inputmode="decimal" step="0.5" min="0" value="${x.kg}" data-act="set-kg" data-si="${si}" data-i="${i}" aria-label="kg"></label>`}
          <label class="sr">${st.timed ? 's' : t('reps')}<input type="number" inputmode="numeric" min="0" value="${x.r}" data-act="set-r" data-si="${si}" data-i="${i}" aria-label="${t('reps')}"></label>
          <button class="tick" data-act="tick" data-si="${si}" data-i="${i}" aria-label="${t('check') || 'ok'}" aria-pressed="${x.d}">${x.d ? icon('check') : ''}</button></div>`).join('')}
        <button class="text" data-act="add-set" data-si="${si}">${icon('plus')}${t('add_set')}</button></section>`; }).join('')}
    <button class="tonal wide" data-act="pick-exercise">${icon('plus')}${t('add_exercise')}</button>
    <div class="row" style="margin-top:14px"><button class="text danger" data-act="discard-workout">${t('discard')}</button><span class="grow"></span><button class="fill big-btn" data-act="finish-workout">${t('finish')}</button></div>${restOverlay(now)}`;
}
function restOverlay(now) {
  if (restUntil <= now) return '';
  return `<div class="rest" role="timer"><span class="muted">${t('rest')}</span><b class="timer" data-until="${restUntil}">${L.clock(restUntil - now).slice(2)}</b>
    <div class="row center"><button class="tonal" data-act="rest" data-d="-15">−15 s</button><button class="tonal" data-act="rest" data-d="15">+15 s</button><button class="fill" data-act="rest" data-d="0">${t('skip')}</button></div></div>`;
}
const makerReq = () => ({ place: (mk ?? {}).place || S.settings.webPlace || 'gym', minutes: (mk ?? {}).minutes || 45, focus: (mk ?? {}).focus || 'AUTO', feel: (mk ?? {}).feel || 'NORMAL', avoid: (mk ?? {}).avoid || [], days: S.settings.trainDays || 3, bodyKg: L.currentKg(S) || 0 });
function makerPage(now) {
  if (!EXS) { exs().then(render); return pageHead(t('maker')) + '<p class="muted">…</p>'; }
  mk ||= { ...makerReq(), seed: now };
  mkPlan ||= K.generate(EXS, makerReq(), goalOf(), expOf(), S.workouts, S.settings.favs || [], now, mk.seed);
  const chips = (key, list) => `<div class="chips">${list.map(([v, n]) => `<button class="chip ${mk[key] === v ? 'on' : ''}" data-act="mk" data-k="${key}" data-v="${v}">${esc(n)}</button>`).join('')}</div>`;
  const avoid = (TX?.[lang()]?.avoid_areas || []).map((n, i) => [K.AVOID[i], n]), feels = (TX?.[lang()]?.feelings || []).map((n, i) => [['TIRED', 'NORMAL', 'GREAT'][i], plain(n)]);
  const p = mkPlan;
  return pageHead(t('maker')) + `<section class="card"><h4>${esc(tx('mk_place'))}</h4>${chips('place', [['gym', tx('place_gym')], ['home', tx('place_home')], ['body', t('place_body')]])}
      <h4>${esc(tx('mk_time'))}</h4>${chips('minutes', [20, 30, 45, 60, 90].map((m) => [m, t('min_n', m)]))}
      <h4>${esc(tx('mk_focus'))}</h4>${chips('focus', ['AUTO', 'FULL', 'UPPER', 'LOWER', 'PUSH', 'PULL', 'LEGS'].map((f) => [f, focusName(f)]))}
      <h4>${esc(tx('mk_feel'))}</h4>${chips('feel', feels)}
      <h4>${esc(tx('mk_avoid'))}</h4><div class="chips">${avoid.map(([v, n]) => `<button class="chip ${mk.avoid.includes(v) ? 'on' : ''}" data-act="mk-avoid" data-v="${v}">${esc(n)}</button>`).join('')}</div></section>
    <section class="card"><div class="head"><span class="badge-ic move">${icon('dumbbell')}</span><h3>${esc(focusName(p.focus))}</h3><span class="muted">${t('min_n', p.minutes)}</span></div>
      <p class="muted small">${esc(tx('why_' + p.why, focusName(p.focus)))}</p>${p.deload ? `<div class="tip">${icon('info')}<p class="small">${esc(tx('mk_deload'))}</p></div>` : ''}
      ${p.steps.map((st) => { const work = st.sets.filter((x) => !x.w), s0 = work[0] || st.sets[0]; return `<div class="line"><span class="grow">${esc(exName(st.ex))}<span class="sub">${st.timed ? `${Math.round(s0.r / 60)} min` : `${work.length} × ${s0.r}${s0.kg ? ` · ${num(s0.kg)} kg` : ''}`}</span></span></div>`; }).join('')}
      ${Object.keys(p.week).length ? `<h4>${esc(tx('mk_week_sets', K.weeklyTarget(expOf())))}</h4>${Object.entries(p.week).map(([m, [v, tg]]) => `<div class="muscle"><span>${esc(muscleName(m))}</span><div class="bar"><i style="width:${Math.min(100, v / tg * 100)}%"></i></div><span class="num small">${num(v, 0)}/${tg}</span></div>`).join('')}` : ''}
      <div class="row wrap"><button class="tonal" data-act="mk-again">${t('other_option')}</button><span class="grow"></span><button class="fill big-btn" data-act="mk-start">${t('start_this')}</button></div></section>`;
}
function planPage(now) { return pageHead(t('meal_plan')) + planCard(now); }
function libraryPage() { return pageHead(t('library')) + libraryView(false); }

// ---------------- the food sheets ----------------
/** The meal sheet: time + foods; nothing is written until Save (like Android 1.79). Saving a meal ends a running fast at the meal time. */
async function mealSheet(meal) {
  await foods();
  const items = meal?.foods ? meal.foods.map((e) => [...e]) : [];
  let q = '', list = 0;
  const at = meal?.at ?? Date.now();
  const fp = () => {
    if (q.trim()) return L.foodSearch(q, FOODS);
    if (list === 0) return S.food.recent.map((id) => FMAP[id]).filter(Boolean);
    if (list === 1) return FOODS.filter((f) => S.food.favs.includes(f.id));
    return S.food.mine.map(mineFood);
  };
  ask(`<h2>${t('meal')}</h2><label>${t('when')}<input type="datetime-local" name="at" value="${localInput(at)}" required></label>
    <div id="picked"></div><input type="search" id="fq" placeholder="${t('search_food')}" autocomplete="off" aria-label="${t('search_food')}">
    <div class="chips" id="fl"></div><div class="results" id="fr"></div><div id="amt"></div>`, (v) => {
    if (!items.length) return false;
    const when = timeOr(v.at, at);
    if (meal) { meal.at = when; meal.foods = items; }
    else { S.meals.push({ id: L.newId(S.meals), at: when, size: 1, note: '', carbs: null, foods: items }); const f = L.activeFast(S); if (f && when > f.start) { L.endFast(S, when); setTimeout(() => rateSheet(f), 300); } }
    S.food.recent = [...new Set([...items.map((e) => e[0]), ...S.food.recent])].slice(0, 30);
    save();
  }, { del: meal ? () => { S.meals = S.meals.filter((m) => m !== meal); save(); } : null, okText: t('save_meal'), ready: (form) => {
    const pick = form.querySelector('#picked'), fr = form.querySelector('#fr'), fl = form.querySelector('#fl'), amt = form.querySelector('#amt');
    const draw = () => {
      pick.innerHTML = items.length ? `<h4>${t('picked')}, ${Math.round(items.reduce((a, e) => a + e[3], 0))} kcal</h4>` + items.map((e, i) => `<div class="line"><span class="grow">${esc(entryName(e))}<span class="sub">${Math.round(e[2])} g</span></span><b class="num">${Math.round(e[3])}</b><button type="button" class="icon-btn danger" data-i="${i}" aria-label="${t('del')}">${icon('close')}</button></div>`).join('') : '';
      fl.innerHTML = q.trim() ? '' : [t('recent'), t('favs'), t('mine')].map((n, i) => `<button type="button" class="chip ${list === i ? 'on' : ''}" data-l="${i}">${n}</button>`).join('') + `<button type="button" class="chip" data-new="1">${icon('plus')}${t('new_food')}</button>`;
      fr.innerHTML = fp().map((f) => `<div class="line"><button type="button" class="grow line" style="border:0;padding:0" data-f="${esc(f.id)}"><span class="grow">${esc(foodName(f))}<span class="sub">${Math.round(f.k)} kcal / 100 g</span></span></button>
        <button type="button" class="icon-btn" data-fav="${esc(f.id)}" aria-label="${t('favs')}" aria-pressed="${S.food.favs.includes(f.id)}">${S.food.favs.includes(f.id) ? '★' : '☆'}</button></div>`).join('');
      fr.scrollTop = 0; // a new search or list starts at the top
    };
    // The amount: grams (or units), typed in the sheet itself.
    const askAmount = (f) => {
      const unit = f.u === 'u' && f.ug ? f.ug : null;
      amt.innerHTML = `<div class="card" style="margin:0;background:var(--bg)"><b>${esc(foodName(f))}</b><div class="row"><label class="grow">${unit ? t('units') : t('grams')}<input id="amtv" type="number" inputmode="decimal" min="0" step="${unit ? 0.5 : 5}" value="${unit ? 1 : 100}"></label>
        <button type="button" class="fill" id="amtok">${t('add')}</button></div></div>`;
      const v = amt.querySelector('#amtv'); v.focus(); v.select();
      amt.querySelector('#amtok').onclick = () => { const n = parseFloat(String(v.value).replace(',', '.')); if (n > 0) { items.push(L.entry(f, unit ? n * unit : n, foodName(f))); amt.innerHTML = ''; draw(); } };
    };
    form.querySelector('#fq').oninput = (e) => { q = e.target.value; draw(); };
    pick.onclick = (e) => { const i = e.target.closest('[data-i]')?.dataset.i; if (i != null) { items.splice(+i, 1); draw(); } };
    fl.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l != null) { list = +b.dataset.l; draw(); } if (b.dataset.new) newFood(draw); };
    fr.onclick = (e) => {
      const fav = e.target.closest('[data-fav]')?.dataset.fav;
      if (fav) { S.food.favs = S.food.favs.includes(fav) ? S.food.favs.filter((x) => x !== fav) : [...S.food.favs, fav]; keep(); draw(); return; }
      const id = e.target.closest('[data-f]')?.dataset.f; if (id) askAmount(FMAP[id]);
    };
    draw();
  } });
}
function newFood(done) {
  const name = prompt(t('food_name')); if (!name) return;
  const k = parseFloat(String(prompt(`${t('per100')}: kcal`) || '').replace(',', '.')); if (!(k >= 0)) return;
  const n = (x) => parseFloat(String(prompt(`${t('per100')}: ${t(x)} (g)`, '0') || '0').replace(',', '.')) || 0;
  const e = [`m${Date.now()}`, name, 100, k, n('protein'), n('carbs'), n('fat')];
  S.food.mine.push(e); if (FOODS) { const m = mineFood(e); FOODS.push(m); FMAP[m.id] = m; } keep(); done();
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
/** After a fast: how it went (hunger, energy, mood 1 to 5, a note), like the Android "Como correu?". The coach reads it. */
function rateSheet(f) {
  const row = (k, label) => `<h4>${esc(tx(label))}</h4><div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-r="${k}" data-n="${n}" class="${f[k] === n ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="${k}" value="${f[k] ?? ''}">`;
  ask(`<h2>${esc(tx('how_was_it'))}</h2><p class="muted">${L.hm(L.lenMin(f))}, ${t('goal').toLowerCase()} ${fmtGoal(f.goalMin)}</p>${row('hunger', 'rate_hunger')}${row('energy', 'rate_energy')}${row('mood', 'rate_mood')}
    <label>${t('note')}<input name="note" value="${esc(f.note || '')}" maxlength="200"></label>`, (v) => {
    for (const k of ['hunger', 'energy', 'mood']) f[k] = v[k] ? +v[k] : null; f.note = v.note || ''; save();
  }, { cancelText: t('skip'), ready: (form) => form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    form.querySelector(`[name=${b.dataset.r}]`).value = b.dataset.n; form.querySelectorAll(`[data-r=${b.dataset.r}]`).forEach((x) => x.classList.toggle('on', x === b));
  }) });
}

// ---------------- onboarding ----------------
function welcomeView() {
  return `<section class="hero"><div class="cavybig">${cavy('happy')}</div><h1>${t('welcome')}</h1><p class="muted">${t('welcome_text')}</p></section>
    <form class="card" data-form="welcome"><label>${t('cavy_name')}<input name="cavyName" value="Bolota" maxlength="30" required></label>
    <label>${t('main_goal')}<select name="mainGoal">${Object.entries(t('goals')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <label>${t('experience')}<select name="experience">${Object.entries(t('exps')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <div class="row"><label class="grow">${t('height')}<input name="heightCm" type="number" inputmode="numeric" min="100" max="250" required></label>
    <label class="grow">${t('kg')}<input name="kg" type="number" inputmode="decimal" step="0.1" min="30" max="300"></label></div>
    <button class="fill wide big-btn">${t('begin')}</button></form>
    <section class="card"><p class="muted">${t('or_import')}</p><label class="tonal filebtn" tabindex="0">${t('import')}<input type="file" accept=".zip,.json,application/zip,application/json" data-act="import" hidden></label></section>`;
}

// ---------------- wardrobe, carrots, badges ----------------
const lvNow = () => L.levelOf(L.xp(S)).n;
function itemStatus(it, earned, lvl) {
  if (S.wear[it.slot] === it.id) return t('wearing');
  if (Wd.unlocked(S, it, earned, lvl)) return t('yours');
  if (it.badge) { const b = Wd.BADGES.find((x) => x.id === it.badge); return `${t('badges')}: ${b ? badgeName(b) : ''}`; }
  return `${it.price} ${t('carrots').toLowerCase()}` + (Wd.LEVEL_ITEMS[it.id] ? `, ${t('or_level', Wd.LEVEL_ITEMS[it.id])}` : '');
}
/** The item card's own line: the carrot price as a badge, or what it is to you (wearing, yours, a badge's prize). */
function itemTag(it, earned, lvl) {
  const worn = S.wear[it.slot] === it.id, open = Wd.unlocked(S, it, earned, lvl);
  if (worn || open || it.badge) return `<span class="tag ${worn ? 'on' : open ? 'own' : ''}">${worn ? icon('check') : ''}${esc(itemStatus(it, earned, lvl))}</span>`;
  const lv = Wd.LEVEL_ITEMS[it.id];
  return `<span class="tag price ${Wd.coins(S) >= it.price ? '' : 'short'}">${icon('carrot')}${it.price}</span>${lv ? `<span class="sub">${esc(t('or_level', lv))}</span>` : ''}`;
}
function wardrobePage() {
  if (!TX) return '<p class="muted">…</p>';
  const earned = Wd.earnedBadges(S), lvl = lvNow(), slots = [...Wd.SLOTS, 'BADGES'], names = [...tx('slot_names'), t('badges')];
  const head = pageHead(t('wardrobe'), `<button class="chip" data-act="coin-history">${icon('carrot')}${Wd.coins(S)}</button>`) +
    `<div class="hero"><div class="cavybig">${cavy('happy')}</div></div><div class="chips scroll" role="tablist">${slots.map((k, i) => `<button role="tab" aria-selected="${wtab === k}" class="chip ${wtab === k ? 'on' : ''}" data-act="wtab" data-k="${k}">${esc(names[i])}</button>`).join('')}</div>`;
  if (wtab === 'BADGES') {
    const st = Wd.stats(S);
    return head + `<section class="card">${Wd.BADGES.map((b) => { const got = earned.has(b.id), v = Math.min(b.target, st[b.value] || 0);
      return `<div class="line"><span class="emoji ${got ? '' : 'dim'}" aria-hidden="true">${b.secret && !got ? '?' : b.emoji}</span><span class="grow"><b>${esc(b.secret && !got ? tx('secret_badge') : badgeName(b))}</b>
        <span class="sub">${esc(tx(Wd.badgeGoalKey(b, got), b.target))}</span>${got ? `<span class="sub">${S.badgeDates?.[b.id] ? dateF(S.badgeDates[b.id]) : ''}</span>` : b.secret ? '' : `<div class="bar"><i style="width:${v / b.target * 100}%"></i></div>`}</span>
        ${got ? icon('check') : b.secret ? '' : `<span class="muted small num">${v}/${b.target}</span>`}</div>`; }).join('')}</section>`;
  }
  return head + `<div class="grid" style="margin-top:12px">${Wd.ITEMS.filter((i) => i.slot === wtab).map((it) => `<button class="ex item ${S.wear[it.slot] === it.id ? 'worn' : ''}" data-act="item" data-id="${it.id}">
    ${cavy('calm', { ...S.wear, [it.slot]: it.id })}<span><b>${esc(itemName(it))}</b>${itemTag(it, earned, lvl)}</span></button>`).join('')}</div>`;
}
function itemSheet(id) {
  const it = Wd.ITEMS.find((i) => i.id === id), earned = Wd.earnedBadges(S), lvl = lvNow(), open = Wd.unlocked(S, it, earned, lvl);
  S.settings.tried = [...new Set([...(S.settings.tried || []), id])]; // trying on counts for the "Fashion lover" badge
  const worn = S.wear[it.slot] === id, canBuy = !open && it.price > 0 && !it.badge, money = Wd.coins(S);
  const tints = open && Wd.TINTABLE.has(id) ? `<div class="chips">${Wd.SWATCHES.map((c) => `<button type="button" class="swatch ${((S.settings.tints || {})[id] >>> 0) === c ? 'on' : ''}" style="background:${Wd.css(c)}" data-tint="${c}" aria-label="${Wd.css(c)}"></button>`).join('')}<button type="button" class="chip" data-tint="">${t('original')}</button></div>` : '';
  ask(`<div class="hero"><div class="cavybig">${cavy('happy', { ...S.wear, [it.slot]: id })}</div><h2>${esc(itemName(it))}</h2><div class="center-tag">${itemTag(it, earned, lvl)}</div>
    ${canBuy && money < it.price ? `<p class="muted small">${t('need_more', it.price - money)}</p>` : ''}</div>${tints}`,
  open || (canBuy && money >= it.price) ? () => { if (!open) Wd.buy(S, it); if (!(open && worn)) S.wear[it.slot] = id; else delete S.wear[it.slot]; save(); } : null,
  { okText: !open ? t('buy_wear', it.price) : worn ? t('take_off') : t('wear'), cancelText: t('close'), ready: (f) => f.querySelectorAll('[data-tint]').forEach((b) => (b.onclick = () => {
    S.settings.tints = { ...(S.settings.tints || {}) }; if (b.dataset.tint) S.settings.tints[id] = +b.dataset.tint; else delete S.settings.tints[id];
    dlg.close(); save(); itemSheet(id);
  })) });
  keep();
}
function coinHistory() {
  const kinds = { fast: t('c_fast'), streak: t('c_streak'), workout: t('c_workout'), water: t('c_water'), steps: t('c_steps'), weight: t('c_weight'), stairs: t('c_stairs'), couples: t('c_couples'), games: t('c_games') };
  const rows = [...Wd.coinLedger(S), ...Wd.spendLedger(S)].sort((a, b) => b[0] - a[0]).slice(0, 300);
  ask(`<h2>${t('carrots')}: ${Wd.coins(S)}</h2><div class="results">${rows.map(([at, n, k]) => `<div class="line"><span class="grow">${k.startsWith('buy:') ? esc(itemName(Wd.ITEMS.find((i) => i.id === k.slice(4)) || { id: k })) : esc(kinds[k] || k)}<span class="sub">${at ? dtF(at) : ''}</span></span><b class="num ${n < 0 ? 'danger' : ''}">${n > 0 ? '+' : ''}${n}</b></div>`).join('')}</div>`,
    null, { cancelText: t('close') });
}
/** Level gifts already bought: pick a free item of about the same price (stays in the Level window until picked). */
function swapHtml(lvl) {
  return Wd.swapsDue(S, lvl).map((id) => { const it = Wd.ITEMS.find((i) => i.id === id);
    return `<p><b>${t('swap', esc(itemName(it)))}</b></p><div class="chips">${Wd.swapChoices(S, id).map((c) => `<button type="button" class="chip" data-swap="${id}" data-pick="${c.id}">${esc(itemName(c))}, ${c.price}</button>`).join('')}</div>`; }).join('');
}

// ---------------- meal plan ----------------
async function mealData() { await foods(); if (!MEALS) [MEALS, SWAPS] = await Promise.all([data('meals'), data('swaps')]); }
const prefs = () => M.prefsOf(S.food.prefs);
const diet = () => S.food.profile?.diet || 'BALANCED';
const autoSlots = () => M.fastingSlots(S.profile?.usualStartMin ?? 1200, S.goalMin);
let optCache = null;
function planOptions(p = prefs()) {
  const key = `${lang()}|${JSON.stringify(p)}|${(S.food.recipes || []).length}`;
  if (optCache?.key !== key) optCache = { key, list: [...MEALS.map((m) => M.optionOf(m, FMAP, lang() === 'pt', p, SWAPS)).filter(Boolean), ...(S.food.recipes || []).map(M.recipeOption)] };
  return optCache.list;
}
const slotName = (c) => tx('plan_slots')[c === 's' ? 6 : M.MEAL_SLOTS.indexOf(c)] || c;
const hasPhoto = (key) => key.startsWith('b:') && MEALS?.find((m) => m.id === key.slice(2))?.ph;
const photo = (key, cls = 'thumb') => (hasPhoto(key) ? `<img class="${cls}" loading="lazy" src="data/meal_photos/${key.slice(2)}.webp" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'${cls} noimg'}))">` : `<div class="${cls} noimg"></div>`);
function planCard(now) {
  if (!MEALS) { mealData().then(render); return `<section class="card"><h3>${t('meal_plan')}</h3><p class="muted">…</p></section>`; }
  const plan = S.food.plan || [], today = L.dayKey(now), days = [...new Set(plan.map((q) => q[0]))].filter((d) => d >= today).sort();
  if (!days.length) return `<section class="card"><h3>${t('meal_plan')}</h3><p class="muted">${t('plan_none')}</p><button class="fill" data-act="plan-prefs">${t('plan_make')}</button></section>`;
  if (!days.includes(planDay)) planDay = days[0];
  const byKey = Object.fromEntries(planOptions().map((o) => [o.key, o]));
  const rows = plan.map((q, i) => [q, i]).filter(([q]) => q[0] === planDay).sort((a, b) => M.MEAL_SLOTS.indexOf(a[0][1]) - M.MEAL_SLOTS.indexOf(b[0][1]));
  const kcal = rows.filter(([q]) => !q[4]).reduce((a, [q]) => a + (byKey[q[2]] ? M.optionK(byKey[q[2]]) * q[3] : 0), 0);
  return `<section class="card"><div class="head"><span class="badge-ic food">${icon('calendar')}</span><h3>${t('week_plan')}</h3><button class="icon-btn" data-act="plan-shop" aria-label="${t('shopping')}">${icon('cart')}</button><button class="icon-btn" data-act="plan-prefs" aria-label="${t('plan_prefs')}">${icon('sliders')}</button></div>
    <div class="chips scroll">${days.map((d) => `<button class="chip ${d === planDay ? 'on' : ''}" data-act="plan-day" data-d="${d}">${d === today ? t('today') : new Date(d + 'T12:00').toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' })}</button>`).join('')}</div>
    <p class="muted small">${t('plan_day_kcal', Math.round(kcal))}</p>
    ${rows.map(([q, i]) => { const o = byKey[q[2]]; return `<button class="line" data-act="plan-meal" data-i="${i}">${photo(q[2])}<span class="grow"><span class="sub">${esc(slotName(q[1]))}${q[5] ? `, ${t('log_it').toLowerCase()}` : ''}${q[4] ? `, ${t('ate_out').toLowerCase()}` : ''}</span>
      <b>${esc(o?.name || '?')}</b><span class="sub">${o ? `${Math.round(M.optionK(o) * q[3])} kcal` : ''}</span></span>${q[5] ? icon('check') : icon('chev')}</button>`; }).join('')}
    <button class="outline" data-act="plan-new">${t('plan_new')}</button></section>`;
}
function newPlan(p = prefs()) {
  S.food.plan = M.makePlan(L.dayKey(Date.now()), planOptions(p), diet(), p, FMAP, L.foodTargets(S)?.kcal ?? null, Date.now(), autoSlots());
  S.food.bought = []; planDay = null; save();
}
function planMealSheet(i) {
  const q = S.food.plan[i], o = planOptions().find((x) => x.key === q[2]); if (!o) return;
  const items = o.items.map((e) => [e[0], e[1], ...e.slice(2).map((v) => Math.round(v * q[3] * 10) / 10)]);
  ask(`${photo(q[2], 'photo')}<h2>${esc(o.name)}</h2><p class="muted">${[slotName(q[1]), `${Math.round(M.optionK(o) * q[3])} kcal`, o.min ? `${o.min} min` : '', o.key.startsWith('b:') ? tx('plan_skills')[o.skill] : '', o.key.startsWith('b:') ? tx('plan_costs')[o.cost] : ''].filter(Boolean).map(esc).join(', ')}</p>
    ${o.swaps.length ? `<p class="muted small">${o.swaps.map(([a, b]) => (b ? `${esc(a)}: ${esc(b)}` : `${esc(a)}: −`)).join('; ')}</p>` : ''}
    <h4>${t('ingredients')}</h4>${items.map((e) => `<div class="line"><span class="grow">${esc(entryName(e))}</span><span class="muted num">${Math.round(e[2])} g</span></div>`).join('')}
    ${o.steps.length ? `<h4>${t('how')}</h4><ol>${o.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    <div class="row wrap"><button type="button" class="tonal grow" data-p="change">${t('plan_change')}</button><button type="button" class="tonal grow" data-p="out">${q[4] ? t('ate_home') : t('ate_out')}</button></div>`,
  q[5] ? null : () => {
    const at = Date.now();
    S.meals.push({ id: L.newId(S.meals), at, size: 1, note: '', carbs: null, foods: items });
    const f = L.activeFast(S); if (f && at > f.start) { L.endFast(S, at); setTimeout(() => rateSheet(f), 300); }
    q[5] = true; save();
  }, { okText: t('log_it'), cancelText: t('close'), ready: (f) => {
    f.querySelector('[data-p=change]').onclick = () => { S.food.plan = M.changePlanned(S.food.plan, i, planOptions(), diet(), prefs(), FMAP, L.foodTargets(S)?.kcal ?? null, Date.now(), autoSlots()); dlg.close(); save(); planMealSheet(i); };
    f.querySelector('[data-p=out]').onclick = () => { q[4] = !q[4]; dlg.close(); save(); };
  } });
}
function prefsSheet() {
  const p = prefs(), names = (k) => tx(k);
  let dis = [...p.dis];
  const ingredients = [...new Set(MEALS.flatMap((m) => m.items.map((x) => x[0])))].filter((id) => FMAP[id]).sort((a, b) => foodName(FMAP[a]).localeCompare(foodName(FMAP[b])));
  const chk = (name, val, on, label) => `<label class="chk"><input type="checkbox" name="${name}" value="${val}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
  ask(`<h2>${t('plan_prefs')}</h2>
    <h4>${esc(tx('pf_meals'))}</h4><label class="chk"><input type="checkbox" name="follow" ${p.slots == null ? 'checked' : ''}> ${esc(tx('pf_follow_fast'))}</label>
    <div class="chips">${M.MEAL_SLOTS.map((c) => chk('slot', c, (p.slots ?? autoSlots().join('')).includes(c), slotName(c))).join('')}</div>
    <h4>${esc(tx('pf_time'))}</h4><div class="chips">${[15, 30, 45, 60].map((m) => `<label class="chk"><input type="radio" name="min" value="${m}" ${p.min === m ? 'checked' : ''}> ${m === 60 ? '60+' : m} min</label>`).join('')}</div>
    ${chk('easy', '1', p.easy, tx('pf_easy'))}
    <h4>${esc(tx('pf_budget'))}</h4><div class="chips">${names('pf_budgets').map((b, i) => `<label class="chk"><input type="radio" name="budget" value="${i}" ${p.budget === i ? 'checked' : ''}> ${esc(b)}</label>`).join('')}</div>
    <h4>${esc(tx('pf_cuisines'))}</h4><div class="chips">${M.CUISINES.map((c, i) => chk('cui', c, p.cui.includes(c), names('pf_cuisine_names')[i])).join('')}</div>
    <h4>${esc(tx('pf_avoid'))}</h4><div class="chips">${M.ALLERGENS.map((a, i) => chk('avoid', a, p.avoid.includes(a), names('pf_allergen_names')[i])).join('')}</div>
    <h4>${esc(tx('pf_dislikes'))}</h4><div id="dis" class="chips"></div><input type="search" id="disq" placeholder="${t('search_food')}" autocomplete="off" aria-label="${esc(tx('pf_dislikes'))}"><div id="disr" class="results short chips"></div>
    <p class="muted small" id="fit"></p>`, (v, form) => {
    const fd = new FormData(form);
    S.food.prefs = { dis, avoid: fd.getAll('avoid'), min: +(fd.get('min') || 60), easy: fd.has('easy'), slots: fd.has('follow') ? null : fd.getAll('slot').join('') || 'd', budget: +(fd.get('budget') ?? 2), cui: fd.getAll('cui') };
    newPlan(M.prefsOf(S.food.prefs));
  }, { okText: tx('pf_save'), ready: (form) => {
    const draw = () => {
      form.querySelector('#dis').innerHTML = dis.map((id) => `<button type="button" class="chip on" data-un="${id}">${esc(foodName(FMAP[id]))}${icon('close')}</button>`).join('');
      const fd = new FormData(form), pp = M.prefsOf({ dis, avoid: fd.getAll('avoid'), min: +(fd.get('min') || 60), easy: fd.has('easy'), budget: +(fd.get('budget') ?? 2), cui: fd.getAll('cui') });
      const [b, m, s] = M.fitCounts(planOptions(pp), diet(), pp, FMAP);
      form.querySelector('#fit').textContent = tx('pf_count_kinds', b, m, s);
    };
    const q = form.querySelector('#disq'), r = form.querySelector('#disr');
    q.oninput = () => { const w = L.fold(q.value.trim()); r.innerHTML = w ? ingredients.filter((id) => !dis.includes(id) && L.fold(`${FMAP[id].en} ${FMAP[id].pt}`).includes(w)).slice(0, 30).map((id) => `<button type="button" class="chip" data-dis="${id}">${esc(foodName(FMAP[id]))}</button>`).join('') : ''; r.scrollTop = 0; };
    form.addEventListener('click', (e) => { const a = e.target.closest('[data-dis]')?.dataset.dis, u = e.target.closest('[data-un]')?.dataset.un; if (a) { dis.push(a); q.value = ''; r.innerHTML = ''; draw(); } if (u) { dis = dis.filter((x) => x !== u); draw(); } });
    form.addEventListener('change', draw); draw();
  } });
}
function shopSheet() {
  const today = L.dayKey(Date.now()), byKey = Object.fromEntries(planOptions().map((o) => [o.key, o])), need = M.shopping(S.food.plan || [], today, byKey);
  const have = new Set(S.food.have || []), bought = new Set(S.food.bought || []);
  const ids = Object.keys(need).filter((id) => FMAP[id]).sort((a, b) => (FMAP[a].g || '').localeCompare(FMAP[b].g || '') || foodName(FMAP[a]).localeCompare(foodName(FMAP[b])));
  const amount = (id) => { const f = FMAP[id], g = need[id]; return f.u === 'u' && f.ug ? `${Math.max(1, Math.round(g / f.ug))} × ${Math.round(f.ug)} g` : g >= 1000 ? `${num(g / 1000, 1)} kg` : `${Math.round(g)} g`; };
  const toBuy = ids.filter((id) => !have.has(id)), atHome = ids.filter((id) => have.has(id));
  const row = (id, home) => `<div class="line"><label class="chk grow"><input type="checkbox" data-buy="${id}" ${bought.has(id) ? 'checked' : ''} ${home ? 'disabled' : ''}> <span class="${bought.has(id) ? 'struck' : ''}">${esc(foodName(FMAP[id]))}</span></label><span class="muted small num">${amount(id)}</span>
    <button type="button" class="text small" data-home="${id}">${home ? t('need_it') : t('have_it')}</button></div>`;
  const text = t('shopping') + '\n' + toBuy.filter((id) => !bought.has(id)).map((id) => `- ${foodName(FMAP[id])}, ${amount(id)}`).join('\n');
  ask(`<h2>${t('shopping')}</h2>${ids.length ? '' : `<p class="muted">${t('none_yet')}</p>`}<div class="results">${toBuy.map((id) => row(id, false)).join('')}
    ${atHome.length ? `<h4>${t('at_home')}</h4>${atHome.map((id) => row(id, true)).join('')}` : ''}</div>`, toBuy.length ? () => {
    if (navigator.share) navigator.share({ text }).catch(() => {}); else navigator.clipboard?.writeText(text).then(() => toast(t('share')));
    return false;
  } : null, { okText: t('share'), cancelText: t('close'), ready: (f) => f.addEventListener('click', (e) => {
    const b = e.target.dataset.buy, h = e.target.dataset.home;
    if (b) { S.food.bought = e.target.checked ? [...new Set([...(S.food.bought || []), b])] : (S.food.bought || []).filter((x) => x !== b); keep(); e.target.nextElementSibling.classList.toggle('struck', e.target.checked); }
    if (h) { S.food.have = have.has(h) ? [...have].filter((x) => x !== h) : [...have, h]; keep(); dlg.close(); shopSheet(); }
  }) });
}

// ---------------- exercise library ----------------
let lib = { q: '', mu: '', eq: '' };
function libraryView(pick) {
  if (!EXS) { exs().then(render); return '<p class="muted">…</p>'; }
  const mus = [...new Set(EXS.flatMap((e) => e.mu))].sort(), eqs = [...new Set(EXS.map((e) => e.eq))].sort();
  return `<div class="filters"><input type="search" placeholder="${t('search')}" value="${esc(lib.q)}" data-act="lib-q" autocomplete="off" aria-label="${t('search')}">
    <div class="row"><select data-act="lib-mu" aria-label="${t('muscle')}"><option value="">${t('muscle')}</option>${mus.map((m) => `<option value="${esc(m)}" ${lib.mu === m ? 'selected' : ''}>${esc(muscleName(m))}</option>`).join('')}</select>
    <select data-act="lib-eq" aria-label="${t('gear')}"><option value="">${t('gear')}</option>${eqs.map((m) => `<option value="${esc(m)}" ${lib.eq === m ? 'selected' : ''}>${esc(gearName(m))}</option>`).join('')}</select></div></div>
    <div class="grid">${libItems(pick)}</div>`;
}
function libItems(pick) {
  const q = L.fold(lib.q.trim()), favs = S.settings.favs || [];
  const list = EXS.filter((e) => (!lib.mu || e.mu.includes(lib.mu)) && (!lib.eq || e.eq === lib.eq) && (!q || L.fold(`${e.en} ${e.pt}`).includes(q)))
    .sort((a, b) => (favs.includes(b.id) ? 1 : 0) - (favs.includes(a.id) ? 1 : 0) || exName(a.id).localeCompare(exName(b.id))).slice(0, 300);
  return list.map((e) => `<button class="ex" data-act="${pick ? 'add-step' : 'ex-info'}" data-ex="${esc(e.id)}">
    ${e.img[0] ? `<img loading="lazy" src="${IMG + e.img[0]}" alt="">` : `<div class="noimg">${icon('dumbbell')}</div>`}<span>${esc(lang() === 'pt' ? e.pt : e.en)}</span></button>`).join('');
}
/** Library filters redraw only the grid, and a new search or filter starts it at the top. */
function wireLibrary(root, pick) {
  const grid = () => root.querySelector('.grid');
  const redo = () => { grid().innerHTML = libItems(pick); if (root.closest('dialog')) root.closest('.sheet').scrollTop = 0; else scrollTo(0, 0); };
  root.querySelector('[data-act=lib-q]').oninput = (e) => { lib.q = e.target.value; redo(); };
  root.querySelector('[data-act=lib-mu]').onchange = (e) => { lib.mu = e.target.value; redo(); };
  root.querySelector('[data-act=lib-eq]').onchange = (e) => { lib.eq = e.target.value; redo(); };
  if (pick) grid().onclick = (e) => { const b = e.target.closest('[data-act=add-step]'); if (b) acts['add-step'](b.dataset, e); };
}

// ---------------- small sheets ----------------
function quickKcal(m) {
  const opened = Date.now();
  ask(`<h2>${t('quick_kcal')}</h2><label>kcal<input name="k" type="number" min="1" max="5000" value="${m?.kcal ?? ''}" required></label><label>${t('note')}<input name="n" value="${esc(m?.note || '')}"></label>
    <label>${t('when')}<input type="datetime-local" name="at" value="${localInput(m?.at ?? Date.now())}" required></label>`, (v) => {
    const at = timeOr(v.at, m?.at ?? opened);
    if (m) Object.assign(m, { kcal: +v.k, note: v.n, at }); else { S.meals.push({ id: L.newId(S.meals), at, size: 1, note: v.n, carbs: null, kcal: +v.k }); const f = L.activeFast(S); if (f && at > f.start) { L.endFast(S, at); setTimeout(() => rateSheet(f), 300); } }
    save();
  }, { del: m ? () => { S.meals = S.meals.filter((x) => x !== m); save(); } : null });
}
function weightSheet(w) {
  const opened = Date.now();
  ask(`<h2>${t('weight')}</h2><label>${t('kg')}<input name="kg" type="number" inputmode="decimal" step="0.1" min="20" max="400" value="${w?.kg ?? L.currentKg(S) ?? ''}" required></label>
    <label>${t('when')}<input type="datetime-local" name="at" value="${localInput(w?.at ?? Date.now())}" required></label>`, (v) => {
    const kg = parseFloat(v.kg), at = timeOr(v.at, w?.at ?? opened); if (!(kg > 0)) return false;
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
/** Starts a workout from the maker's plan (its steps, focus and the place's kind). */
function startPlan(p) {
  const w = L.newWorkout(S); w.steps = p.steps.map((st) => ({ ...st, sets: st.sets.map((x) => ({ ...x })) })); w.focus = p.focus; w.name = focusName(p.focus);
  S.workouts.push(w); page = 'workout'; mk = null; mkPlan = null; save();
}

// ---------------- render + events ----------------
const view = document.getElementById('view'), nav = document.getElementById('nav'), top = document.getElementById('top');
function render() {
  const now = Date.now();
  document.documentElement.lang = lang();
  const keepScroll = scrollY, focus = document.activeElement?.dataset?.act;
  if (!S.profile) { nav.hidden = true; top.innerHTML = ''; view.innerHTML = welcomeView(); return; }
  nav.hidden = false;
  const lv = L.levelOf(L.xp(S));
  top.innerHTML = `<div class="hello"><b>${esc(cavyName())}</b><span>${esc(dayF(now))}</span></div>
    <button class="chip" data-act="wardrobe" aria-label="${t('carrots')}">${icon('carrot')}${TX ? Wd.coins(S) : ''}</button><button class="chip" data-act="level">${t('level', lv.n)}</button>`;
  nav.innerHTML = [['today', 'today'], ['progress', 'progress'], ['me', 'me']].map(([k, i]) => `<button class="${tab === k && !page ? 'on' : ''}" data-act="tab" data-k="${k}" aria-current="${tab === k && !page ? 'page' : 'false'}"><span class="pill">${icon(i)}</span>${t(k)}</button>`).join('');
  const pages = { wardrobe: wardrobePage, workout: workoutPage, maker: makerPage, info: infoPage, plan: planPage, library: libraryPage };
  view.innerHTML = page ? pages[page](now) : { today: todayView, progress: progressView, me: meView }[tab](now);
  syncWake();
  scrollTo(0, keepScroll);
  if (focus === 'lib-q') { const q = view.querySelector('[data-act=lib-q]'); q?.focus(); q?.setSelectionRange(q.value.length, q.value.length); }
}
// Each second only the clocks change; the whole screen redraws once a minute (the dial, "to go").
let tick = 0;
setInterval(() => {
  if (!S.profile) return;
  const now = Date.now();
  for (const el of document.querySelectorAll('[data-since]')) el.textContent = L.clock(now - +el.dataset.since);
  for (const el of document.querySelectorAll('[data-until]')) el.textContent = L.clock(Math.max(0, +el.dataset.until - now)).slice(2);
  if (restUntil && restUntil <= now) { restUntil = 0; beep(); if (!dlg.open) render(); }
  const a = document.activeElement, typing = a && (a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA');
  if (++tick % 60 === 0 && !dlg.open && !typing && !page) render();
}, 1000);
// While a workout runs the screen stays on (setting shared with Android, on by default). The browser drops the lock when the page hides, so it is asked again on return.
let wake = null;
async function syncWake() {
  const want = S.profile && S.settings.screenOnWorkout !== false && !!curW() && document.visibilityState === 'visible';
  if (want && !wake && navigator.wakeLock) { try { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } catch {} }
  if (!want && wake) { wake.release().catch(() => {}); wake = null; }
}
document.addEventListener('visibilitychange', syncWake);
function beep() {
  try { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.25, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6); o.start(); o.stop(c.currentTime + 0.6); } catch {}
  navigator.vibrate?.([200, 100, 200]);
}
const go = (p) => { page = p; scrollTo(0, 0); render(); };
const acts = {
  tab: (d) => { page = null; tab = d.k; scrollTo(0, 0); render(); },
  sub: (d) => { sub = d.k; scrollTo(0, 0); render(); },
  more: (d) => { showAll[d.k] = !showAll[d.k]; render(); },
  cal: (d) => { const b = new Date(calMonth ?? new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()); b.setMonth(b.getMonth() + +d.d); calMonth = b.getTime(); render(); },
  day: (d) => { const x = new Date((dayView ?? L.startOfDay(Date.now())) + 12 * L.HOUR); x.setDate(x.getDate() + +d.d); dayView = Math.min(L.startOfDay(Date.now()), L.startOfDay(x.getTime())); render(); },
  'close-page': () => { if (page === 'maker') { mk = null; mkPlan = null; } go(null); },
  info: (d) => { go('info'); setTimeout(() => document.getElementById('stage' + d.i)?.scrollIntoView(), 30); },
  wardrobe: () => go('wardrobe'), badges: () => { wtab = 'BADGES'; go('wardrobe'); }, wtab: (d) => { wtab = d.k; render(); },
  item: (d) => itemSheet(d.id), 'coin-history': () => coinHistory(),
  'open-plan': async () => { await mealData(); go('plan'); }, 'open-library': () => go('library'), 'open-workout': () => go('workout'),
  'open-maker': () => { mk = null; mkPlan = null; go('maker'); },
  mk: (d) => { mk[d.k] = d.k === 'minutes' ? +d.v : d.v; if (d.k === 'place') S.settings.webPlace = d.v; mkPlan = null; render(); },
  'mk-avoid': (d) => { mk.avoid = mk.avoid.includes(d.v) ? mk.avoid.filter((x) => x !== d.v) : [...mk.avoid, d.v]; mkPlan = null; render(); },
  'mk-again': () => { mk.seed = (mk.seed || 1) + 7919; mkPlan = null; render(); },
  'mk-start': () => startPlan(mkPlan),
  'start-suggested': () => { const p = suggestedPlan(Date.now()); if (p?.steps.length) startPlan(p); else go('maker'); },
  'plan-prefs': async () => { await mealData(); prefsSheet(); }, 'plan-new': async () => { await mealData(); newPlan(); },
  'plan-day': (d) => { planDay = d.d; render(); }, 'plan-meal': async (d) => { await mealData(); planMealSheet(+d.i); }, 'plan-shop': async () => { await mealData(); shopSheet(); },
  goal: (d) => { S.goalMin = +d.h * 60; save(); },
  'start-fast': () => { const opened = Date.now(), m = B.lastMealBefore(S, opened), at0 = m ? m.at : opened;
    ask(`<h2>${t('start_fast')}</h2><label>${esc(tx('when_stopped_eating'))}<input type="datetime-local" name="at" value="${localInput(at0)}" max="${localInput(opened)}" required></label>`,
      (v) => { L.startFast(S, Math.min(Date.now(), timeOr(v.at, at0))); save(); }, { okText: t('start_fast') }); },
  'end-fast': () => { const f = L.activeFast(S); L.endFast(S); save(); rateSheet(f); },
  hungry: () => { const f = L.activeFast(S); if (!f) return; (S.hunger ||= []).push({ at: Date.now(), fastId: f.id }); save(); toast(tx('hungry_tip')); },
  'coach-yes': (d) => { B.acceptCoach(S, +d.g); save(); }, 'coach-no': () => { B.dismissCoach(S); save(); },
  eat: () => mealSheet(null),
  'edit-start': () => { const f = L.activeFast(S); ask(`<h2>${t('edit_start')}</h2><label>${t('start')}<input type="datetime-local" name="s" value="${localInput(f.start)}" max="${localInput(Date.now())}" required></label>`, (v) => { f.start = Math.min(Date.now(), fromInput(v.s)); save(); }); },
  drink: () => { S.drinks.push({ id: L.newId(S.drinks), at: Date.now(), ml: L.glassMl(S) }); save(); },
  'edit-drink': (d) => { const x = S.drinks.find((y) => y.id === +d.id); if (!x) return; ask(`<h2>${t('water')}</h2><label>ml<input name="ml" type="number" min="10" max="3000" value="${x.ml}" required></label><label>${t('when')}<input type="datetime-local" name="at" value="${localInput(x.at)}" required></label>`, (v) => { x.ml = +v.ml; x.at = fromInput(v.at); save(); }, { del: () => { S.drinks = S.drinks.filter((y) => y !== x); save(); } }); },
  'log-weight': () => weightSheet(null), 'edit-weight': (d) => weightSheet(S.weights.find((w) => w.at === +d.at)),
  'log-measure': () => measureSheet(null), 'edit-measure': (d) => measureSheet(S.measures.find((m) => m.id === +d.id)),
  'edit-fast': (d) => { const f = S.fasts.find((x) => x.id === +d.id); if (!f) return; ask(`<h2>${t('fasts')}</h2><label>${t('start')}<input type="datetime-local" name="s" value="${localInput(f.start)}" required></label>
    ${f.end != null ? `<label>${t('end')}<input type="datetime-local" name="e" value="${localInput(f.end)}" required></label>` : ''}<label>${t('goal')} (h)<input name="g" type="number" min="12" max="48" step="0.5" value="${f.goalMin / 60}"></label>
    <label>${t('note')}<input name="n" value="${esc(f.note || '')}"></label>${f.end != null ? `<button type="button" class="tonal" data-rate="1">${esc(tx('how_was_it'))}</button>` : ''}`, (v) => {
      const s = fromInput(v.s), en = v.e ? fromInput(v.e) : null; if (en != null && en <= s) return false; Object.assign(f, { start: s, goalMin: Math.round(+v.g * 60), note: v.n }); if (en != null) f.end = en; save();
    }, { del: () => { S.fasts = S.fasts.filter((x) => x !== f); S.hunger = (S.hunger || []).filter((h) => h.fastId !== f.id); save(); }, ready: (form) => form.querySelector('[data-rate]')?.addEventListener('click', () => { dlg.close(); rateSheet(f); }) }); },
  level: () => { const lv = L.levelOf(L.xp(S));
    const gifts = Object.entries(Wd.LEVEL_ITEMS).map(([id, at]) => { const it = Wd.ITEMS.find((i) => i.id === id), sw = (S.settings.levelSwaps || {})[id];
      return `<div class="line"><span class="ev">${icon(lv.n >= at ? 'check' : 'trophy')}</span><span class="grow">${t('level', at)}: ${esc(itemName(it))}${sw ? `, ${esc(itemName(Wd.ITEMS.find((i) => i.id === sw)))}` : ''}</span></div>`; }).join('');
    ask(`<h2>${t('level', lv.n)}</h2><div class="bar"><i style="width:${lv.into / lv.need * 100}%"></i></div><p>${t('xp', lv.into, lv.need, lv.n + 1)}</p><p class="muted small">${t('xp_how')}</p>${gifts}${swapHtml(lv.n)}`, null,
      { cancelText: t('close'), ready: (f) => f.querySelectorAll('[data-swap]').forEach((b) => (b.onclick = () => { Wd.swapLevelItem(S, b.dataset.swap, b.dataset.pick); dlg.close(); save(); acts.level(); })) }); },
  'finish-workout': () => { const w = curW(); w.steps.forEach((s) => (s.sets = s.sets.filter((x) => x.d))); w.steps = w.steps.filter((s) => s.sets.length); w.end = Date.now(); restUntil = 0; if (!w.steps.length) S.workouts = S.workouts.filter((x) => x !== w); page = null; save(); },
  'discard-workout': () => { if (confirm(t('delete_ask'))) { S.workouts = S.workouts.filter((x) => x !== curW()); restUntil = 0; page = null; save(); } },
  'pick-exercise': async () => { await exs(); ask(`<h2>${t('add_exercise')}</h2><div id="pick">${libraryView(true)}</div>`, null, { ready: (f) => wireLibrary(f.querySelector('#pick'), true) }); },
  'add-step': (d) => { const e = EXMAP[d.ex]; curW().steps.push(K.stepFor(e, goalOf(), expOf(), S.workouts, 'NORMAL', L.currentKg(S) || 0)); dlg.close(); save(); },
  'del-step': (d) => { curW().steps.splice(+d.si, 1); save(); },
  'add-set': (d) => { const st = curW().steps[+d.si], last = st.sets.at(-1) || { r: st.lo || 10, kg: 0 }; st.sets.push({ r: last.r, kg: last.kg, d: false, w: false }); save(); },
  tick: (d) => { const st = curW().steps[+d.si], x = st.sets[+d.i]; x.d = !x.d; if (x.d && !x.w && st.rest) restUntil = Date.now() + st.rest * 1000; save(); },
  rest: (d) => { restUntil = +d.d === 0 ? 0 : Math.max(Date.now(), restUntil + +d.d * 1000); render(); },
  'ex-info': async (d) => { await exs(); const e = EXMAP[d.ex]; if (!e) return; const fav = (S.settings.favs || []).includes(e.id);
    ask(`<h2>${esc(lang() === 'pt' ? e.pt : e.en)}</h2>${e.img.length ? `<img class="photo" src="${IMG + e.img[0]}" alt="">` : ''}<p class="muted small">${esc([...e.mu.map(muscleName), gearName(e.eq)].join(', '))}</p>
      <h4>${t('how')}</h4><ol>${e.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`, () => { S.settings.favs = fav ? S.settings.favs.filter((x) => x !== e.id) : [...(S.settings.favs || []), e.id]; save(); },
      { okText: fav ? `★ ${t('favs')}` : `☆ ${t('favs')}`, cancelText: t('close') }); },
  'log-activity': () => ask(`<h2>${t('log_activity')}</h2><label>${t('workout')}<select name="a">${Object.entries(t('activities')).filter(([k]) => k !== 'WEIGHTS' && k !== 'STAIRS').map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <label>${t('start')}<input type="datetime-local" name="s" value="${localInput(Date.now() - 30 * L.MIN)}" required></label><label>${t('minutes')}<input name="m" type="number" min="1" max="600" value="30" required></label>`,
    (v) => { const w = L.newWorkout(S, fromInput(v.s), v.a); w.end = w.start + +v.m * L.MIN; S.workouts.push(w); save(); }),
  'edit-workout': async (d) => { await exs(); const w = S.workouts.find((x) => x.id === +d.id); if (!w) return;
    ask(`<h2>${esc(w.name || t('activities')[w.activity] || t('workout'))}</h2><p class="muted">${dtF(w.start)}, ${L.hm((w.end - w.start) / L.MIN)}, ${t('volume', Math.round(L.workoutVolume(w)))}, ${B.workoutKcal(w, L.currentKg(S) || 70)} kcal</p>${(w.steps || []).map((s) => `<h4>${esc(exName(s.ex))}</h4><p class="num">${s.sets.filter((x) => x.d).map((x) => `${num(x.kg)} kg × ${x.r}`).join(', ')}</p>`).join('')}`,
      null, { cancelText: t('close'), del: () => { S.workouts = S.workouts.filter((x) => x !== w); save(); } }); },
  'edit-meal': (d) => { const m = S.meals.find((x) => x.id === +d.id); if (!m) return; if (m.foods?.length) mealSheet(m); else quickKcal(m); },
  'quick-kcal': () => quickKcal(null), 'food-setup': () => foodSetup(),
  export: () => {
    const blob = new Blob([makeZip('data.json', JSON.stringify(S))], { type: 'application/zip' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `cavylife-backup-${L.dayKey(Date.now())}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
  if (dlg.open && !dlg.contains(el)) return;
  if (dlg.contains(el) && el.dataset.act === 'add-step') return; // handled by wireLibrary
  const fn = acts[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, e);
});
// Labels that open a file picker work with the keyboard too.
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('filebtn')) { e.preventDefault(); e.target.querySelector('input')?.click(); } });
// Sets: typed numbers are kept without a redraw (the keyboard stays up). What-ifs redraw the forecast.
view.addEventListener('change', (e) => {
  const d = e.target.dataset;
  if (d.act === 'set-kg' || d.act === 'set-r') { const x = curW().steps[+d.si].sets[+d.i]; if (d.act === 'set-kg') x.kg = Math.max(0, parseFloat(e.target.value) || 0); else x.r = Math.max(0, parseInt(e.target.value) || 0); keep(); }
  if (d.act === 'whatif') { const w = new Set(S.settings.whatIf || []); if (e.target.checked) w.add(d.k); else w.delete(d.k); S.settings.whatIf = [...w]; save(); }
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
    S = L.normalize(s); FOODS = null; sugCache = null; optCache = null;
    // Badges a backup already earned are dated quietly (one toast for the load, not one line per badge).
    S.badgeDates = { ...(S.badgeDates || {}) }; for (const id of Wd.earnedBadges(S)) S.badgeDates[id] ??= Date.now();
    lastCoins = Wd.coins(S); save(); toast(t('import_ok'));
  } catch { toast(t('import_bad')); }
});
document.addEventListener('submit', (e) => {
  const f = e.target.dataset.form; if (!f) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  if (f === 'welcome') {
    S.profile = { mainGoal: v.mainGoal, extraGoals: [], heightCm: +v.heightCm, targetKg: null, experience: v.experience || 'NEW', usualStartMin: 1200, cavyName: v.cavyName.trim() || 'Bolota', fur: 'GINGER' };
    if (parseFloat(v.kg) > 0) S.weights.push({ at: Date.now(), kg: parseFloat(v.kg), source: 'manual' });
  }
  if (f === 'profile') {
    const [hh, mm] = (v.usualStart || '20:00').split(':').map(Number);
    Object.assign(S.profile, { cavyName: v.cavyName.trim() || 'Bolota', fur: v.fur, mainGoal: v.mainGoal, experience: v.experience, heightCm: +v.heightCm || S.profile.heightCm, targetKg: parseFloat(v.targetKg) || null, usualStartMin: hh * 60 + mm });
  }
  if (f === 'settings') {
    S.settings.webLang = v.webLang; S.settings.waterTargetMl = +v.waterTargetMl || null; S.settings.glassMl = +v.glassMl || 250; S.settings.autoAdjust = !!v.autoAdjust; S.settings.screenOnWorkout = !!v.screenOnWorkout;
    S.settings.trainDays = Math.min(7, Math.max(1, +v.trainDays || 3)); S.settings.maxFastMin = Math.min(48, Math.max(12, +v.maxFastH || 48)) * 60; if (S.goalMin > S.settings.maxFastMin) S.goalMin = S.settings.maxFastMin;
  }
  sugCache = null; save(); if (f !== 'welcome') toast(t('saved')); else scrollTo(0, 0);
});
// The exercise library page: wire its inputs after each draw.
new MutationObserver(() => { const r = view.querySelector('.filters'); if (r && !r.dataset.wired) { r.dataset.wired = 1; wireLibrary(view, false); } }).observe(view, { childList: true });

Promise.all([data('stages'), data('text')]).then(([s, x]) => { STAGES = s; TX = x; lastCoins = S.profile ? Wd.coins(S) : null; render(); askHomeScreen(); });
// A new version (sw.js changed) takes over: reload once so the new files show at once.
let reloading = false; const hadWorker = !!navigator.serviceWorker?.controller;
navigator.serviceWorker?.addEventListener('controllerchange', () => { if (!reloading && hadWorker) { reloading = true; location.reload(); } });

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
