/** «Эксперт»: готовые ответы с источниками. Нет темы: так и говорит. Искусственный интеллект не подключён. */
import { TOPICS } from "./data";
import type { Note, Profile, State } from "./types";
type St = State | null;
export interface TopicView {
    id: string;
    group: string;
    q: string;
    text: string[];
    me: string;
    src: string[];
    keys: string[];
}
type Topic = (typeof TOPICS)[number];
export declare const topics: (p?: Profile | null, st?: St) => TopicView[];
/** Самая близкая тема по корням слов. Если вопрос не о том или совпало только общее слово, null. */
export declare function find(text: string): Topic | null;
export declare function answer(text: string, p?: Profile | null, st?: St): {
    id: string | null;
    text: string;
};
/** Комментарий к тренировке: ищем только опасные симптомы и боль в суставах. Ничего не додумываем. */
export declare function fromComment(text: string, p: Profile): Note[];
export {};
