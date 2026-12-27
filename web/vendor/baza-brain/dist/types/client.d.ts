/** Готовые шаги приложения: анкета -> программа -> опрос -> тренировка -> отчёт.
 * Каждая функция получает данные клиента целиком и возвращает новые. Хранит их само приложение, обычным JSON. */
import { type Source } from "./data";
import * as E from "./engine";
import type { Card, Day, GoalView, Item, Logs, Note, Plan, Pre, Profile, Program, Ready, Result, Session, State, Upcoming } from "./types";
export interface Workout {
    id: number;
    program: string;
    day: Day;
    status: "active" | "done" | "stopped";
    pre: Pre;
    ready: Ready;
    plan: Plan;
    logs: Logs;
    comment?: string;
    result?: Result;
}
/** Всё о человеке. Новый: newClient(). */
export interface Client {
    version: 1;
    profile: Profile | null;
    state: State | null;
    workouts: Workout[];
    body: {
        day: Day;
        w: number;
    }[];
}
export declare const newClient: () => Client;
export declare const activeWorkout: (c: Client) => Workout | null;
export interface ProgramView {
    id: string;
    name: string;
    kind: Program["kind"];
    tagline: string;
    who: string;
    how: string;
    weeks: number;
    n: number;
    sessions: {
        name: string;
        minutes: number;
        items: (Item & Card & {
            time: boolean;
        })[];
    }[];
    volume: Record<string, number>;
    cites: (Source & {
        id: string;
    })[];
    origin: string;
}
export declare function programView(b: {
    program: string;
    n: number;
    sessions: Session[];
}): ProgramView;
export interface Options {
    screen: E.Screen;
    options: (ProgramView & {
        why: string[];
        explain: Note[];
    })[];
    total: number;
    approach: E.Approach | null;
    rejected: {
        id: string;
        name: string;
        reason: string;
    }[];
}
/** Подходящие программы от лучшей к запасной и причины отказа для остальных. */
export declare function options(c: Client): Options;
/** Сохраняет анкету. Ошибки в ответах: BrainError с полем fields. Идущая программа перестраивается сразу, changes расскажет, что изменилось. */
export declare function saveProfile(c0: Client, raw: Record<string, unknown>, today: Day): {
    client: Client;
    screen: E.Screen;
    changes: string[];
};
/** Начать программу или перейти на другую: накопленные веса переносятся. */
export declare function startProgram(c0: Client, id: string, today: Day): Client;
/** Ответ на предложение из state.proposal. */
export declare function answerProposal(c0: Client, accept: boolean, today: Day): Client;
export interface Home {
    screen: E.Screen | null;
    program: ProgramView | null;
    plan: Plan | null;
    week: number;
    upcoming: Upcoming[];
    explain: Note[];
    goals: GoalView[];
    active: Workout | null;
}
/** Вызывать при открытии приложения: учитывает перерыв, пропуски и новые запреты. Возвращённые данные нужно сохранить. */
export declare function open(c0: Client, today: Day): {
    client: Client;
    home: Home;
};
/** Опрос перед тренировкой. Ничего не начинает, только показывает решение и план. */
export declare const check: (c: Client, raw: Record<string, unknown>) => {
    ready: Ready;
    plan: Plan | null;
};
/** Начать тренировку. Если одна уже открыта, вернётся она. */
export declare function startWorkout(c0: Client, raw: Record<string, unknown>, today: Day): {
    client: Client;
    workout: Workout;
};
export declare function postpone(c0: Client, days: 1 | 2 | 3 | 7, today: Day): Client;
/** Сохранять после каждого подхода: logs = { ключ упражнения: { sets, rir, form, pain } }. */
export declare function saveLogs(c0: Client, id: number, logs: unknown): Client;
/** Удалить начатую по ошибке тренировку. */
export declare function cancelWorkout(c0: Client, id: number): Client;
/** Закрыть тренировку: следующий вес, разбор, адаптация. Повторное нажатие вернёт тот же результат. */
export declare function finishWorkout(c0: Client, id: number, body?: {
    logs?: unknown;
    comment?: string;
}): {
    client: Client;
    result: Result;
};
/** Чем можно заменить упражнение программы. */
export declare function swapList(c: Client, session: number, key: string): Card[];
export declare function swapExercise(c0: Client, session: number, key: string, to: string): Client;
/** Список целей целиком: { bench: { w: 110, r: 1 } }. План перестраивается сразу, программа меняется только по согласию. */
export declare function saveGoals(c0: Client, raw: unknown, today: Day): Client;
export interface GoalsView {
    goals: GoalView[];
    lifts: {
        id: string;
        name: string;
        reps: boolean;
        blocked: string;
    }[];
}
export declare function goalsView(c: Client, today: Day): GoalsView;
/** Назначить проверку цели на ближайшую тренировку с этим упражнением. null снимает проверку. */
export declare function tryGoal(c0: Client, lift: string | null, today: Day): Client;
export declare function saveBodyWeight(c0: Client, w: number, today: Day): Client;
export interface Progress {
    lifts: {
        id: string;
        name: string;
        unit: string;
        main: boolean;
        pts: [Day, number][];
    }[];
    week_volume: Record<string, number>;
    history: Workout[];
    body: Client["body"];
}
export declare function progress(c: Client, today: Day): Progress;
export interface CatalogItem {
    id: string;
    name: string;
    kind: string;
    tagline: string;
    sex: string;
    places: string[];
    goals: string[];
    exp: string[];
    days: number[];
    weeks: number;
    reason: string;
    best: number | null;
    now: boolean;
}
/** Все программы. reason пустой, если человек может начать её сейчас; best: место в личном рейтинге. */
export declare function catalog(c: Client): CatalogItem[];
/** Состав одной программы, собранный под человека, даже если она ему не подходит. */
export declare function catalogProgram(c: Client, id: string): ProgramView & {
    reason: string;
    now: boolean;
    why: string[];
    explain: Note[];
};
