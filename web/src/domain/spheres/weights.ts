/** Все веса подбора в одном месте. */
export const W = {
  /** Место метода в программе: первый важнее. */
  program: 14, programStep: 1.5,
  /** Совпало с ответом человека. Больше трёх совпадений не добавляют. */
  boost: 4, boostMax: 3,
  stage: { start: 5, keep: 2, push: 0 },
  evidence: { высокий: 3, средний: 2, ограниченный: 1, 'наш совет': 0 } as Record<string, number>,
  /** Метод отвечает на причину, из-за которой человек обычно бросает. */
  quits: 3,
  /** Дорога и окна между занятиями: это время уже есть, его не надо отнимать у вечера. */
  ride: 3, gap: 2,
  /** Метод прямо про ту помеху, которую человек назвал (первый факт в boost). */
  direct: 16,
  /** Большое дело в часы, когда больше сил. */
  peak: 2,
};
/** Не больше этой доли обещанного времени. Остальное запас: жизнь всегда занимает больше, чем план. */
export const SHARE = 0.6;
/** Дел в день вместе с тренировкой. */
export const MAX_DAY = 3;
export const PROGRAM_WEEKS = 4;
/** Ответы, после которых метод ровно об этом обязан попасть в план. */
export const DIRECT = new Set(['study.distract:noise', 'study.distract:people', 'study.lang:write', 'talk.case:critic', 'talk.case:hurt', 'talk.body:snap', 'character.who:friend']);
/** Дел в неделю, меньше которых план пустой, и сколько методов ради этого можно добавить сверх обычного. По обещанным минутам. */
export const FULL = { 15: { deeds: 3, extra: 1 }, 30: { deeds: 4, extra: 2 }, 60: { deeds: 6, extra: 3 } } as const;
/** За неделю до экзамена одно из этих дел стоит каждый день: вспоминать полезнее, чем перечитывать. */
export const DRILL = ['study-ride-recall', 'study-three-days', 'study-explain-aloud', 'study-blank-page'];
export const EVE = 'study-last-evening';
/** Короче этого дорогу и окно не используем. */
export const MIN_ROOM = 5;
export const TIRED_MIN = 5;
