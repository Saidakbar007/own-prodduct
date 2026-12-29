import { BAZA_META } from './baza';

/**
 * Чего нет в базе знаний: какие мышцы подсветить и как записывать нагрузку.
 * Стартовый вес намеренно маленький, дальше его подбирают по запасу повторов.
 * Сверено 27.12.2026: начальные рабочие веса новичков (PMC4590889: жим 43 кг у мужчин и 30 у женщин, тяга 48 и 36, жим вверх 33 и 23,
 * жим ногами 64 и 48) и максимумы активных людей (PMC8199605). Мы ставим ниже: первый подход нужен, чтобы понять запас.
 * Штанга у новичка начинается с пустого грифа, становая с 40 кг. Тренер эти числа не проверял.
 */
export type Part =
  | 'trap' | 'delt' | 'chest' | 'arm' | 'fore' | 'abs' | 'obl' | 'hip' | 'quad' | 'calf'
  | 'lat' | 'low' | 'glute' | 'ham';
export type Group = 'chest' | 'back' | 'leg' | 'arm';
/** bar, db, machine, bag: вес в кг. added: свой вес плюс кг. assist: помощь в кг, меньше значит тяжелее. */
export type Load = 'bar' | 'db' | 'machine' | 'bag' | 'added' | 'assist' | 'band' | 'body';

export interface Meta {
  group: Group | null;
  parts: Part[];
  side: 'front' | 'back';
  load: Load;
  start: number;
  step: number;
  /** Следующий и предыдущий вариант для роста без весов. */
  harder?: string;
  easier?: string;
}

const m = (
  group: Group | null, side: 'front' | 'back', parts: Part[], load: Load,
  start = 0, step = 0, ladder: Pick<Meta, 'harder' | 'easier'> = {},
): Meta => ({ group, side, parts, load, start, step, ...ladder });

const PUSH: Part[] = ['chest', 'delt', 'arm'];
const PULL: Part[] = ['lat', 'arm'];
/** Приседы, выпады, жим ногами. Ягодицы сзади, поэтому на странице упражнения у них две карты. */
export const LEGS: Part[] = ['quad', 'hip', 'glute'];
const HINGE: Part[] = ['ham', 'glute', 'low'];

export const META: Record<string, Meta> = {
  // Без встроенных свойств вроде constructor: имя упражнения может прийти из чужого файла.
  __proto__: null as never,
  ...BAZA_META,
  'goblet-squat': m('leg', 'front', LEGS, 'db', 10, 2),
  'leg-press': m('leg', 'front', LEGS, 'machine', 40, 5),
  'box-squat': m('leg', 'front', LEGS, 'added', 0, 2),
  'db-rdl': m('leg', 'back', HINGE, 'db', 8, 2),
  'hip-thrust': m('leg', 'back', ['glute', 'ham'], 'bar', 20, 2.5),
  'reverse-lunge': m('leg', 'front', LEGS, 'db', 5, 1),
  'leg-curl': m('leg', 'back', ['ham'], 'machine', 15, 2.5),
  'calf-raise': m('leg', 'back', ['calf'], 'added', 0, 2.5),
  'db-bench': m('chest', 'front', PUSH, 'db', 8, 2),
  'chest-machine': m('chest', 'front', PUSH, 'machine', 15, 2.5),
  'incline-db': m('chest', 'front', PUSH, 'db', 6, 2),
  'db-shoulder': m('arm', 'front', ['delt', 'arm'], 'db', 5, 1),
  'lat-pulldown': m('back', 'back', PULL, 'machine', 25, 2.5),
  'cable-row': m('back', 'back', ['lat', 'trap'], 'machine', 20, 2.5),
  'db-row': m('back', 'back', PULL, 'db', 8, 2),
  'assisted-pullup': m('back', 'back', PULL, 'assist', 30, 5),
  'lateral-raise': m('arm', 'front', ['delt'], 'db', 3, 1),
  'db-curl': m('arm', 'front', ['arm'], 'db', 5, 1),
  'triceps-cable': m('arm', 'back', ['arm'], 'machine', 10, 2.5),
  plank: m(null, 'front', ['abs', 'obl'], 'body'),
  'chair-squat': m('leg', 'front', LEGS, 'body', 0, 0, { harder: 'home-squat' }),
  'home-squat': m('leg', 'front', LEGS, 'body', 0, 0, { easier: 'chair-squat' }),
  'home-bridge': m('leg', 'back', ['glute'], 'body', 0, 0, { harder: 'single-bridge' }),
  'single-bridge': m('leg', 'back', ['glute', 'ham'], 'body', 0, 0, { easier: 'home-bridge' }),
  'home-lunge': m('leg', 'front', LEGS, 'body'),
  'push-up-wall': m('chest', 'front', PUSH, 'body', 0, 0, { harder: 'push-up-incline' }),
  'push-up-incline': m('chest', 'front', PUSH, 'body', 0, 0, { harder: 'push-up', easier: 'push-up-wall' }),
  'push-up': m('chest', 'front', PUSH, 'body', 0, 0, { easier: 'push-up-incline' }),
  'band-row': m('back', 'back', PULL, 'band'),
  'backpack-row': m('back', 'back', PULL, 'bag', 5, 1),
  'backpack-hinge': m('leg', 'back', HINGE, 'bag', 5, 1),
  'dead-bug': m(null, 'front', ['abs'], 'body'),
  'back-squat': m('leg', 'front', LEGS, 'bar', 20, 2.5),
  'bench-press': m('chest', 'front', PUSH, 'bar', 20, 2.5),
  deadlift: m('back', 'back', ['low', 'glute', 'ham', 'trap'], 'bar', 40, 2.5),
  'barbell-rdl': m('leg', 'back', HINGE, 'bar', 20, 2.5),
  'overhead-press': m('arm', 'front', ['delt', 'arm'], 'bar', 20, 2.5),
  'barbell-row': m('back', 'back', PULL, 'bar', 20, 2.5),
  'pull-up': m('back', 'back', PULL, 'added', 0, 2.5),
  dips: m('chest', 'front', ['chest', 'arm'], 'added', 0, 2.5),
  'bulgarian-squat': m('leg', 'front', LEGS, 'db', 8, 2),
  'leg-extension': m('leg', 'front', ['quad'], 'machine', 20, 2.5),
  'rear-delt': m('arm', 'back', ['delt', 'trap'], 'db', 3, 1),
  'cable-fly': m('chest', 'front', ['chest'], 'machine', 7.5, 2.5),
  'overhead-triceps': m('arm', 'back', ['arm'], 'machine', 10, 2.5),
  'hanging-leg-raise': m(null, 'front', ['abs', 'hip'], 'body'),
  'home-bulgarian': m('leg', 'front', LEGS, 'bag', 5, 1),
  'backpack-push-up': m('chest', 'front', PUSH, 'bag', 5, 1),
  'pike-push-up': m('arm', 'front', ['delt', 'arm'], 'body'),
  'home-pull-up': m('back', 'back', PULL, 'added', 0, 1),
  'sliding-leg-curl': m('leg', 'back', ['ham', 'glute'], 'body'),
  'band-curl': m('arm', 'front', ['arm'], 'band'),
  'band-lateral': m('arm', 'front', ['delt'], 'band'),
};

/**
 * Старт опытного взрослого. Наши числа, не из базы знаний, их проверяет тренер.
 * Доля от максимума в жиме, приседе или тяге: сколько примерно вышло бы на один раз в этом упражнении.
 */
export const RELATED: Record<string, [lift: 'bench' | 'squat' | 'deadlift', share: number]> = {
  'incline-db': ['bench', 0.33], 'cable-fly': ['bench', 0.15], 'triceps-cable': ['bench', 0.3], 'overhead-triceps': ['bench', 0.25],
  'lateral-raise': ['bench', 0.1], 'rear-delt': ['bench', 0.1], 'db-curl': ['bench', 0.16], 'overhead-press': ['bench', 0.6],
  'barbell-row': ['bench', 0.7], 'lat-pulldown': ['bench', 0.75], 'cable-row': ['bench', 0.75],
  'barbell-rdl': ['deadlift', 0.65], 'bulgarian-squat': ['squat', 0.2], 'leg-press': ['squat', 1.4],
  'leg-curl': ['squat', 0.35], 'leg-extension': ['squat', 0.45], 'hip-thrust': ['squat', 0.8],
};
/** Если веса не назвали, старт умножаем по уровню. Первый подход всё равно разведочный: ответ о запасе сразу правит вес. */
export const LEVEL_START = { новичок: 1, средний: 1.3, продвинутый: 1.6 };

/**
 * Первый вес, пока своего нет. Женщины в среднем поднимают верхом около 52%, низом около 66% от мужского (Miller 1993, pubmed 8477683),
 * поэтому доли 0,6 и 0,7. После 60 лет ещё меньше: это наш запас, точного числа в исследованиях нет. До 18 лет не больше 10 кг.
 */
export function firstKg(id: string, p: { age: number; sex: string }): number {
  const { start, step, load, group } = META[id];
  if (!start || !step) return start;
  if (p.age < 18) return Math.min(start, 10);
  if (load === 'assist') return start;
  const woman = p.sex === 'f';
  // Пустой гриф 20 кг для жима вверх и сгибаний у большинства новичков-женщин уже почти предел: начинаем с короткого грифа.
  if (load === 'bar' && start <= 20) return woman && group === 'arm' ? 10 : start;
  const part = (woman ? (group === 'leg' ? 0.7 : 0.6) : 1) * (p.age >= 60 ? 0.8 : 1);
  return Math.max(load === 'bar' ? 20 : step, Math.round((start * part) / step) * step);
}

export const hasKg = (l: Load) => l !== 'band' && l !== 'body';

export const LOAD_LABEL: Record<Load, string> = {
  bar: 'Вес с грифом, кг',
  db: 'Одна гантель, кг',
  machine: 'Вес, кг',
  bag: 'Рюкзак, кг',
  added: 'Доп. вес, кг',
  assist: 'Помощь, кг',
  band: '',
  body: '',
};

/** Упражнения на одну сторону: так следует из их описания в базе, а в таблицах программ это указано не везде. */
export const ONE_SIDE: Record<string, string> = {
  'db-row': 'на руку', 'backpack-row': 'на руку', 'bulgarian-squat': 'на ногу', 'home-bulgarian': 'на ногу', 'single-bridge': 'на ногу',
};
