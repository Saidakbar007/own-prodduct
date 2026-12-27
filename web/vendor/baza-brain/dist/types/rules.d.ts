import type { Exercise, Profile, Program } from "./types";
/** Свои правила приложения поверх общих. Так «База» и NewLife отличаются, не меняя сам «мозг». */
export interface AppRules {
    /** Верни причину, если программу сейчас показывать нельзя (не утверждена тренером, не для подростка). Пустая строка: можно. */
    program?: (prog: Program, p: Profile) => string;
    /** Верни false, чтобы убрать упражнение из подбора. */
    exercise?: (e: Exercise, p: Profile) => boolean;
}
export declare const rules: AppRules;
/** Вызвать один раз при запуске приложения. Повторный вызов заменяет прежние правила целиком. */
export declare function setRules(r: AppRules): void;
