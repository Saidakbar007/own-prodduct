import type { Card, Exercise, Profile } from "./types";
export declare const LOWER_SLOTS: Set<string>;
export declare const isTime: (e: Exercise) => boolean;
export declare const weighted: (e: Exercise) => boolean;
export declare const hasCable: (e: Exercise) => boolean;
export declare const hasEquip: (e: Exercise, own: Set<string>) => boolean;
export declare function card(e: Exercise): Card;
export declare const EQUIPMENT: [string, string][];
/** Всё, что есть у человека. Низкая перекладина появляется сама, если её можно собрать. */
export declare function owned(p: Pick<Profile, "equipment">): Set<string>;
