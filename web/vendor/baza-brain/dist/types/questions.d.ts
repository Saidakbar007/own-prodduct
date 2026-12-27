export type Answer = string | number | boolean | null;
export interface Field {
    id: string;
    type: "single" | "multi" | "scale" | "number" | "lifts" | "goals" | "sets" | "flag" | "text";
    label: string;
    optional: boolean;
    options?: {
        value: Answer;
        label: string;
        hint?: string;
    }[];
    /** Вариант «ничего»: снимает остальные. */
    none?: string;
    minChoices?: number;
    maxChoices?: number;
    unit?: string;
    hint?: string;
    min?: number;
    max?: number;
    from?: string;
    to?: string;
    /** Условие показа словами. Проверяет его questions(). */
    when?: string;
    sends?: Answer;
    /** Для type lifts и goals: движения, на которые хватает инвентаря. */
    lifts?: {
        id: string;
        name: string;
        reps: boolean;
    }[];
}
export interface Screen {
    screen: string;
    title: string;
    why: string;
    fields: Field[];
}
/** Что обычно есть в полном зале и на площадке: кнопка «отметить всё». */
export declare const PRESETS: Record<string, string[]>;
export declare const REPORT: {
    perExercise: Field[];
    overall: Field[];
};
type Answers = Record<string, unknown>;
/** Экраны анкеты по порядку для уже данных ответов. Вызывать заново после каждого ответа. */
export declare const questions: (answers?: Answers) => Screen[];
/** Вопросы перед тренировкой. */
export declare const preQuestions: (answers?: Answers) => Field[];
/** Можно ли идти дальше: на обязательные вопросы экрана есть ответ. */
export declare const answered: (fields: Field[], a: Answers) => boolean;
/** Ответы для saveProfile(): убирает то, что относится к уже скрытым вопросам. */
export declare function toProfile(a: Answers): Answers;
export {};
