import type { Built, Day, Decision, Exercise, Item, ItemLog, Logs, Plan, PlanSet, Pre, Profile, Proposal, Ready, Result, State, Upcoming } from "./types";
export declare function newState(built: Built, p: Profile, today: Day, history?: string[]): State;
export declare const weekOf: (st: State) => number;
/** Очередь тренировок: пропуск ничего не сжигает, просто сдвигает следующую. */
export declare function upcoming(st: State, today: Day, count?: number): Upcoming[];
export declare function checkPre(c: Record<string, unknown>): {
    pre: Pre;
    errors: Record<string, string>;
};
/** Оценка 0–100. После 5 опросов сон сравнивается с обычным для этого человека. */
export declare function readiness(c: Pre, p: Profile, past: Pre[]): Ready;
export declare function setsFor(it: Item, light?: boolean): PlanSet[];
/** План занятия. Состояние прогрессии не меняется, правим копию. */
export declare function todayPlan(st: State, p: Profile, pre?: Pre | null, ready?: Pick<Ready, "mode"> | null): Plan;
/** Отчёт по упражнению -> новое состояние упражнения и решение с объяснением. */
export declare function after(it0: Item, log: ItemLog, p: Profile, mode: string, deload: boolean): [Item, Decision];
/** Закрывает тренировку. readys: готовность прошлых занятий и сегодняшняя последней. */
export declare function finish(st0: State, plan: Plan, logs: Logs, p: Profile, ready: Pick<Ready, "mode"> | null, today: Day, readys: number[]): [State, Result];
/** После новой цели: предлагаем другую программу, только если она заметно лучше ведёт к ней. */
export declare function forGoals(st: State, p: Profile): Proposal | null;
/** В плане осталось то, что при нынешней анкете нельзя: больной сустав, болезнь, нет оборудования. */
export declare const unsafe: (st: State, p: Profile) => boolean;
/** Перестраивает текущую программу под новую анкету. Веса, рекорды, замены и место в цикле остаются.
 * Состояние null: из программы ничего не осталось, нужен новый выбор. */
export declare function refit(old: State, p: Profile, cause?: string): [State | null, string[]];
/** Раз в две недели восстановление считаем по настоящим опросам, а не по старой анкете.
 * pres: опросы за последние три недели. Меньше шести: рано судить. Если ничего не изменилось, вернётся тот же объект p. */
export declare function recheck(p: Profile, pres: Pre[], today: Day): [Profile, string | null];
/** Перерыв от 10 дней: возвращаемся легче. */
export declare function afterBreak(st0: State, today: Day): [State, string | null];
export declare function swapOptions(st: State, session: number, key: string, p: Profile): Exercise[];
export declare function swap(st0: State, session: number, key: string, to: string, p: Profile): State;
/** При смене программы переносим накопленные максимумы клиента. Меняет now. */
export declare function carry(old: State | null, now: State): State;
/** Три недели подряд выполнено меньше 60% плана: предлагаем реальный ритм вместо упрёков. */
export declare function adherence(st: State, doneDates: Day[], today: Day, p: Profile): Proposal | null;
