/** Единая точка входа. Экрану обычно хватает client.*; engine, training, goals и expert нужны для своих сценариев. */
export * as client from "./client";
export * as engine from "./engine";
export * as training from "./training";
export * as goals from "./goals";
export * as expert from "./expert";
export * as questions from "./questions";
export { pickTip } from "./tips";
export { card, hasEquip, isTime, owned, weighted } from "./exercises";
export { BODY, EX, EXERCISES, LABELS, PROGRAM, PROGRAMS, SOURCES, TOPICS } from "./data";
export { setRules, type AppRules } from "./rules";
export { BrainError } from "./util";
export type { Client, Home, Options, Progress, ProgramView, Workout } from "./client";
export type * from "./types";
