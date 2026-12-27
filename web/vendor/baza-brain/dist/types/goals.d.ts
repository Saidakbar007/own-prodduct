import type { Day, Decision, GoalView, Item, ItemLog, Logs, Plan, PlanSet, Profile, Program, Session, State, Target } from "./types";
export declare const LIFTS: Record<string, string>;
export declare const MAX = 3;
/** Тренировка в истории: этого хватает для прогресса. */
export interface Past {
    day: Day;
    plan: Pick<Plan, "items">;
    logs: Logs | null;
}
export declare const isReps: (lift: string) => boolean;
export declare const text: (lift: string, t: Target) => string;
/** Цели из анкеты или с экрана целей. Пустой список допустим: цель ставят по желанию. */
export declare function parse(raw: unknown): {
    targets: Record<string, Target>;
    error: string;
};
/** Почему цель сейчас нельзя вести. Пустая строка, если можно. */
export declare function blocked(lift: string, p: Profile, t?: Target): string;
export declare const active: (p: Profile) => Record<string, Target>;
/** Цели на максимум или около него: им нужна практика тяжёлых подходов. */
export declare const heavy: (p: Profile) => string[];
/** Подстраивает тренировки под цели клиента, меняет sessions. Повторный вызов ничего не портит, снятая цель возвращает всё назад. */
export declare function aim(sessions: Session[], p: Profile, prog: Program, n: number, banned?: readonly string[]): void;
/** Цели поменялись посреди программы: перестраиваем только затронутые упражнения. */
export declare function retarget(st0: State, p: Profile, prog: Program): State;
/** Лучший расчётный максимум за упражнение. Запас учитываем только в последнем подходе. */
export declare function best1(log: ItemLog, sets?: import("./types").SetLog[]): number | null;
/** [день, расчётный максимум или повторы] по каждой тренировке, где упражнение сделано. */
export declare function points(lift: string, ws: Past[]): [Day, number][];
/** Прогноз только по собственным тренировкам клиента, минимум 4 точки за 3 недели. */
export declare function pace(all: [Day, number][], need: number): string;
export declare function view(p: Profile, ws: Past[], st: State | null, today: Day): GoalView[];
/** Цель взята, только если этот вес и повторы сделаны на самом деле. */
export declare const reached: (p: Profile, plan: Pick<Plan, "items">, logs: Logs) => string[];
/** Один подход на цель и подводящие веса к нему. */
export declare function attempt(it: Item, t: Target): [PlanSet[], PlanSet[]];
/** Итог проверки цели. Меняет st. */
export declare function judge(st: State, it: Item, t: Target, log: ItemLog | undefined, today: Day): Decision;
