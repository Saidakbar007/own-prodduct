/**
 * Мост к пакету «База» (vendor/baza-brain): 280 упражнений и 67 программ. Плюс наши тренажёры из machines.ts.
 * Сам пакет не правим. Совпавшие упражнения показываем нашими карточками, с нашей анимацией и историей.
 */
import { EX, EXERCISES, LABELS, type Exercise } from '@baza/brain';
import type { ExerciseCard, Level } from './kb';
import { GEAR, isMachine, kindOf, MACHINES } from './machines';
import type { Group, Load, Meta, Part } from './exerciseMeta';

/** Наша карточка → то же упражнение в пакете. */
const SAME: Record<string, string> = {
  'goblet-squat': 'goblet', 'leg-press': 'leg_press', 'db-rdl': 'db_rdl', 'hip-thrust': 'hip_thrust', 'reverse-lunge': 'lunge_db', 'leg-curl': 'leg_curl',
  'calf-raise': 'calf_bw', 'db-bench': 'db_bench', 'chest-machine': 'press_machine', 'incline-db': 'incline_db', 'db-shoulder': 'db_press',
  'lat-pulldown': 'pulldown', 'cable-row': 'cable_row', 'db-row': 'db_row', 'assisted-pullup': 'assist_pull', 'lateral-raise': 'lat_raise', 'db-curl': 'curl_db',
  'triceps-cable': 'pushdown', plank: 'plank', 'back-squat': 'squat', 'bench-press': 'bench', deadlift: 'deadlift', 'barbell-rdl': 'rdl', 'overhead-press': 'press',
  'barbell-row': 'bb_row', 'pull-up': 'pullup', dips: 'dips', 'bulgarian-squat': 'bulgarian', 'leg-extension': 'leg_ext', 'rear-delt': 'rear_fly', 'cable-fly': 'fly_cable',
  'overhead-triceps': 'tri_over_cable', 'hanging-leg-raise': 'leg_raise', 'chair-squat': 'box_squat', 'home-squat': 'bw_squat', 'home-bridge': 'bridge',
  'single-bridge': 'bridge1', 'push-up-wall': 'wall_pushup', 'push-up-incline': 'incline_pushup', 'push-up': 'pushup', 'band-row': 'band_row', 'dead-bug': 'dead_bug',
  'pike-push-up': 'pike', 'sliding-leg-curl': 'slide_curl', 'band-curl': 'curl_band', 'band-lateral': 'lat_raise_band',
};
const OURS = new Map(Object.entries(SAME).map(([our, their]) => [their, our]));
/** Упражнение пакета → карточка, которую видит человек. */
export const cardOf = (ex: string) => OURS.get(ex) ?? ex;
/** Карточка → упражнение пакета. Пусто у десяти наших упражнений, которых в пакете нет. */
export const brainOf = (card: string): Exercise | undefined => EX[SAME[card] ?? card];

/** Повторы считаем на одну сторону. Без этой подписи непонятно, 10 раз на обе ноги или на каждую. */
const sides = (t: string, ids: string) => ids.split(' ').map((id): [string, string] => [id, t]);
export const BAZA_SIDE: Record<string, string> = Object.fromEntries([
  ...sides('на ногу', 'lunge_db split_bw shrimp stepup_bw db_leg_curl calf_one cossack side_lunge pistol leg_press_one lunge_bw lunge_bb goblet_lunge smith_split trx_lunge stepup_db rdl_one thrust_one hydrant side_add band_abd one_leg hip_flexor pigeon ham_wall calf_stretch wgs smith_lunge cable_lunge leg_ext_one leg_curl_kneel abd_cable add_cable'),
  ...sides('на руку', 'press_one cable_row_one pulldown_one lat_raise_cable pushdown_one tri_one hs_one fly_one hs_row_one lat_raise_behind getup suitcase'),
  ...sides('на сторону', 'side_plank side_bend side_leg_plank copenhagen twist_lie neck side_bend_cable'),
]);

const PART: Record<string, Part> = {
  quadriceps: 'quad', hamstring: 'ham', gluteal: 'glute', chest: 'chest', 'upper-back': 'lat', 'front-deltoids': 'delt', 'back-deltoids': 'delt', triceps: 'arm',
  biceps: 'arm', calves: 'calf', abs: 'abs', obliques: 'obl', abductor: 'hip', 'lower-back': 'low', forearm: 'fore', trapezius: 'trap',
};
const BEHIND = new Set(['hamstring', 'gluteal', 'upper-back', 'back-deltoids', 'triceps', 'lower-back', 'calves', 'trapezius']);
const GROUP: Record<string, Group> = {
  quadriceps: 'leg', hamstring: 'leg', gluteal: 'leg', calves: 'leg', abductor: 'leg', chest: 'chest', 'upper-back': 'back', 'lower-back': 'back', trapezius: 'back',
  'front-deltoids': 'arm', 'back-deltoids': 'arm', biceps: 'arm', triceps: 'arm', forearm: 'arm',
};
const NO_GROUP = new Set(['mob', 'balance', 'cond', 'abs', 'side']);
const LOAD: Record<Exercise['load'], Load> = { barbell: 'bar', pair: 'db', single: 'db', machine: 'machine', body: 'body', band: 'band', time: 'body' };
/** Шаг для выбора веса до первой записи. Дальше шаг приходит из программы. */
const STEP: Partial<Record<Load, number>> = { bar: 2.5, db: 1, machine: 2.5 };

const added = [...EXERCISES.filter((e) => !OURS.has(e.id)), ...MACHINES];

const meta = (e: Exercise): Meta => {
  const load = LOAD[e.load];
  return {
    group: NO_GROUP.has(e.slot) ? null : (GROUP[e.main[0]] ?? null),
    parts: [...new Set([...e.main, ...e.help].map((m) => PART[m]))],
    side: BEHIND.has(e.main[0]) ? 'back' : 'front',
    load,
    start: load === 'bar' ? 20 : 0,
    step: STEP[load] ?? 0,
  };
};
export const BAZA_META: Record<string, Meta> = Object.fromEntries(added.map((e) => [e.id, meta(e)]));

export const LEVEL: Record<Exercise['level'], Level> = { novice: 'новичок', inter: 'средний', adv: 'продвинутый' };
export const NO_VARIANT = 'Другого варианта нет';
const name = (id: string) => EX[id]?.name ?? NO_VARIANT;
export const muscles = (list: string[]) => list.map((m) => LABELS.muscles[m]).join(', ');
const lower = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const toCard = (e: Exercise): ExerciseCard => ({
  id: e.id,
  type: 'exercise',
  topic: 'Упражнения',
  title: e.name,
  level_from: LEVEL[e.level],
  min_age: e.minAge,
  place: e.places.includes('gym') ? 'зал' : 'дом',
  muscles: lower(muscles([...e.main, ...e.help])),
  setup: e.start,
  movement: `${e.cues.join('. ')}.`,
  cue: e.cues[1] ?? e.cues[0],
  mistakes: e.mistake,
  breathing: e.breath,
  easier: name(e.easier),
  harder: name(e.harder),
  swaps: EXERCISES.filter((x) => x.slot === e.slot && x.id !== e.id && !x.rare).slice(0, 4).map((x) => cardOf(x.id)),
  evidence: '',
  evidence_level: '',
  sources: [],
  teen: '',
  doctor: '',
  // Пакет никто из специалистов не проверял: пометка снимается только после проверки тренером.
  expert_review_required: !e.reviewedBy,
  reviewer: 'trainer',
  status: e.reviewedBy ? 'reviewed' : 'draft',
});
export const BAZA_CARDS: ExerciseCard[] = added.map(toCard);

/** До 18 лет: без штанги, сложной координации и того, что пакет открывает только с 16. */
export const teenExercise = (e: Exercise) => e.load !== 'barbell' && e.skill < 3 && e.minAge <= 14;

const EQUIPMENT = Object.fromEntries(LABELS.equipment);
/** «Штанга и блины, Скамья или Гантели». Пусто, если ничего не нужно. */
export const needs = (e: Exercise) => (isMachine(e.id) && !e.equip[0].length ? GEAR[kindOf(e)]! : e.equip.some((x) => !x.length) ? '' : e.equip.map((x) => x.map((k) => EQUIPMENT[k]).join(', ')).join(' или '));
