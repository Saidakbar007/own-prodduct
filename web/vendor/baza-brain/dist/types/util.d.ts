/** Числа и даты. Округление как в исходной логике: ровно половина идёт к чётному. */
export declare function round(x: number, n?: number): number;
export declare const int: (x: number) => number;
/** До 6 значащих цифр, запятая вместо точки: 82,5. */
export declare function num(x: number): string;
export declare const kg: (x: number) => string;
export declare const addDays: (d: string, n: number) => string;
export declare const diffDays: (a: string, b: string) => number;
/** Понедельник 0, воскресенье 6. */
export declare const weekday: (d: string) => number;
export declare const dayNumber: (d: string) => number;
export declare const isDay: (d: unknown) => d is string;
export declare const mod: (a: number, b: number) => number;
export declare const sum: (a: number[]) => number;
export declare const clone: <T>(x: T) => T;
export declare const cap: (s: string) => string;
type Key = number | string | boolean;
/** Первый из наименьших и первый из наибольших: порядок в данных решает ничью. */
export declare function minBy<T>(a: T[], key: (x: T) => Key[]): T | undefined;
export declare function maxBy<T>(a: T[], key: (x: T) => Key[]): T | undefined;
export declare const sortBy: <T>(a: T[], key: (x: T) => Key[]) => T[];
export declare const uniq: <T>(a: T[]) => T[];
export declare const isNum: (v: unknown) => v is number;
export declare const isObj: (v: unknown) => v is Record<string, unknown>;
export declare const cut: (v: unknown, n: number) => string;
/** Ошибка, текст которой можно показать человеку. */
export declare class BrainError extends Error {
    fields: Record<string, string> | undefined;
    constructor(message: string, fields?: Record<string, string>);
}
export {};
