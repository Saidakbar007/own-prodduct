import { owned } from "./exercises";
import type { Built, Exercise, Experience, Item, Note, Option, Profile, Program, Session, Slot } from "./types";
export { owned };
export declare const RANGES: Record<string, [number, number]>;
/** Ничего не подставляем: пустой обязательный ответ возвращается ошибкой. */
export declare function validate(raw: Record<string, unknown>): {
    profile: Profile;
    errors: Record<string, string>;
};
export interface Screen {
    status: "ok" | "too_young" | "specialist" | "doctor_first";
    text: string;
}
export declare function screen(p: Profile): Screen;
export declare const gentle: (p: Profile) => boolean;
export declare const bmi: (p: Profile) => number;
/** Больные места. Грыжа с симптомами закрывает всё, что грузит поясницу и пресс. */
export declare const limits: (p: Profile) => Set<string>;
export declare const cardiac: (p: Profile) => boolean;
/** Сколько сил забирает жизнь. Плавно: каждый ответ шкалы что-то добавляет. Числа: рабочее правило, не из исследований. */
export declare function strain(p: Profile): [number, string[]];
/** 0 слабое, 1 среднее, 2 хорошее. И причины, которые покажем клиенту. */
export declare function recovery(p: Profile): [0 | 1 | 2, string[]];
/** После долгого перерыва начинаем на ступень ниже. */
export declare function expOf(p: Profile): Experience;
export declare const LOADS: Set<string>;
/** Растяжка, равновесие и интервалы мышечным объёмом не считаются. */
export declare const NOT_VOLUME: Set<string>;
/** Порог по проверенным повторам: «pull5», «push20», «pull<5». */
export declare function enough(rule: string, p: Profile): boolean;
/** Можно ли оставить упражнение, до которого человек уже дорос: пороги по повторам из анкеты не мешают. */
export declare const fits: (e: Exercise, p: Profile) => boolean;
export declare function usable(e: Exercise, p: Profile): boolean;
/** Упражнения слота от лучшего к запасному именно для этого клиента. */
export declare function candidates(slot: string, p: Profile, banned?: readonly string[]): Exercise[];
/** Расчётный максимум на один раз, формула Эпли. */
export declare const e1rm: (w: number, reps: number) => number;
/** Округляем вниз до доступного веса, но не ниже пустого грифа. */
export declare const down: (it: Pick<Item, "floor" | "step">, w: number) => number;
export declare function makeItem(key: string, sl: Slot, e: Exercise, prog: Program, p: Profile): Item;
/** Рабочий вес из реального результата клиента. Меняет it. */
export declare function seed(it: Item, e1: number): void;
export declare const RAMP: number[];
export declare function minutes(items: Item[], warm?: number): number;
/** Подходы в неделю на мышцу: прямая работа 1, помощь 0,5 (счёт из Pelland и соавт.). */
export declare function volume(sessions: Session[], perWeek: number): Record<string, number>;
/** Убираем второстепенное, пока тренировка не влезет во время клиента. Меняет items, возвращает число убранных подходов. */
export declare function fitTime(items: Item[], limit: number): number;
export declare function pickN(prog: Program, p: Profile): number | null;
/** Пустая строка, если подходит. Иначе причина простыми словами. */
export declare function eligible(prog: Program, p: Profile): string;
/** Собирает программу под человека: упражнения, повторы, подходы, время. */
export declare function assemble(prog: Program, p: Profile, banned?: readonly string[], extraSets?: Record<string, number>): Built;
export declare function score(prog: Program, b: Built, p: Profile, history?: readonly string[]): [number, string[]];
/** Все подходящие программы от лучшей к запасной. */
export declare function choose(p: Profile, history?: readonly string[], banned?: readonly string[]): Option[];
export interface Approach {
    kind: "mcrobert" | "modern";
    mcrobert: string[];
    modern: string[];
    text: string;
}
/** Почему победил Макроберт или современная схема: ответы анкеты, которые двигают оценку в каждую сторону. */
export declare function approach(p: Profile, opts: Option[]): Approach | null;
/** n дней из удобных с самым ровным отдыхом. При равенстве берём вариант, где есть день prefer. */
export declare function spreadDays(days: number[], n: number, prefer?: number | null): number[];
/** Сколько тренировок в неделю клиент реально потянет. */
export declare function pickDays(p: Profile): number;
/** Что именно из анкеты повлияло на программу. */
export declare function explain(p: Profile, b: Pick<Built, "program" | "sessions" | "cut">): Note[];
export declare const rejected: (p: Profile) => {
    id: string;
    reason: string;
}[];
