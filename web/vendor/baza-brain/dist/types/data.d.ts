import type { Exercise, Experience, Goal, Program } from "./types";
export interface Source {
    title: string;
    trust: string;
    url: string;
    text: string;
}
interface Labels {
    equipment: [string, string][];
    muscles: Record<string, string>;
    goals: Record<Goal, string>;
    experience: Record<Experience, string>;
    limits: Record<string, string>;
    health: Record<string, string>;
    sports: Record<string, string>;
    days: string[];
    priorities: Record<string, {
        name: string;
        muscles: string[];
        slots: string[];
    }>;
    sore: Record<string, {
        name: string;
        muscles: string[];
    }>;
    lifts: Record<string, string>;
    goalLifts: Record<string, string>;
    goalPlan: Record<Goal, string>;
    healthPlan: Record<string, {
        text: string;
        src: string;
    }>;
}
export declare const EXERCISES: Exercise[];
export declare const PROGRAMS: Program[];
export declare const LABELS: Labels;
export declare const SOURCES: Record<string, Source>;
export declare const TIPS: {
    personal: {
        text: string;
        src: string;
    }[];
    common: {
        text: string;
        src: string;
    }[];
};
export declare const TOPICS: {
    id: string;
    group: string;
    q: string;
    keys: string[];
    text: string;
    src: string[];
}[];
/** Плоские контуры мышц: сторона -> [мышца, многоугольники в поле 100×200]. */
export declare const BODY: Record<"front" | "back", [string, string[]][]>;
export declare const EX: Record<string, Exercise>;
export declare const PROGRAM: Record<string, Program>;
export {};
