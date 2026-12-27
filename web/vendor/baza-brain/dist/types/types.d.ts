export type Goal = "mass" | "strength" | "recomp" | "cut" | "health";
export type Experience = "novice" | "inter" | "adv";
export type Limit = "lower_back" | "knee" | "shoulder" | "elbow" | "wrist" | "hip" | "neck";
export type HealthFlag = "heart" | "pressure" | "chest_pain" | "surgery" | "pregnancy" | "hernia" | "diabetes";
export type Load = "barbell" | "pair" | "single" | "machine" | "body" | "band" | "time";
export type ItemMode = "cycle" | "double" | "linear" | "wave" | "reps" | "time";
/** День в виде "2026-12-26". Часовой пояс выбирает приложение. */
export type Day = string;
export interface Exercise {
    id: string;
    name: string;
    slot: string;
    places: string[];
    /** Варианты инвентаря: достаточно любого одного набора. [[]] значит «ничего не нужно». */
    equip: string[][];
    load: Load;
    unit: "rep" | "sec";
    weighted: boolean;
    lo: number;
    hi: number;
    main: string[];
    help: string[];
    /** При боли в этих местах упражнение не даём. */
    avoid: string[];
    level: Experience;
    skill: number;
    minAge: number;
    maxAge: number | null;
    axial: boolean;
    impact: boolean;
    rare: boolean;
    need: string;
    easier: string;
    harder: string;
    start: string;
    cues: string[];
    mistake: string;
    breath: string;
    pics: number;
    reviewedBy: string | null;
}
export interface Slot {
    slot: string;
    sets: number;
    lo: number;
    hi: number;
    main: boolean;
    opt: boolean;
    alt?: boolean;
    prefer?: string;
    soft?: string[];
}
export interface Program {
    id: string;
    name: string;
    kind: "mcrobert" | "modern";
    tagline: string;
    who: string;
    how: string;
    cites: string[];
    per_week: number[];
    mode: ItemMode;
    weeks: number;
    sessions: {
        name: string;
        slots: Slot[];
    }[];
    goals: Partial<Record<Goal, number>>;
    exp: Partial<Record<Experience, number>>;
    style: string;
    rir: number;
    min_age: number;
    max_age: number;
    needs: string[];
    min_recovery: number;
    gentle: boolean;
    deload_every: number;
    rest: number[];
    sex: "any" | "m" | "f";
    places: string[];
    focus: string[];
    helps: string[];
    only_helps: boolean;
    kit: string[];
    lifts: string[];
    reps: string[];
    sport: boolean;
    nw: boolean;
    body_only: boolean;
    healthy?: boolean;
    short?: boolean;
    origin: string;
    reviewedBy: string | null;
}
export interface Target {
    w: number | null;
    r: number;
    since: Day | null;
    done: Day | null;
}
/** Проверенная анкета. Получать только из validate(): оно ничего не подставляет. */
export interface Profile {
    goal: Goal;
    sex: "m" | "f";
    experience: Experience;
    layoff: "none" | "short" | "long";
    place: "gym" | "home" | "outdoor" | "mixed";
    style: "brief" | "volume" | "any";
    age: number;
    height_cm: number;
    weight_kg: number;
    sleep_h: number;
    stress: number;
    job_load: number;
    sport_days: number;
    session_min: number;
    health_flags: HealthFlag[];
    limitations: Limit[];
    days: number[];
    equipment: string[];
    priorities: string[];
    sport_kind: "legs" | "upper" | "fight" | "light" | null;
    max_pullups: number | null;
    max_pushups: number | null;
    db_max?: number;
    bar_jump?: number;
    doctor_ok: boolean;
    known: Record<string, {
        w: number;
        r: number;
    }>;
    targets: Record<string, Target>;
    /** Средние сон и стресс по опросам последних недель, ставит recheck(). */
    live?: {
        sleep_h: number;
        stress: number;
        day: Day;
    };
}
/** Упражнение внутри программы вместе с прогрессом клиента. */
export interface Item {
    key: string;
    ex: string;
    slot: string;
    main: boolean;
    opt: boolean;
    mode: ItemMode;
    lo: number;
    hi: number;
    sets: number;
    rir: number;
    rest: number;
    w: number | null;
    target: number;
    step: number;
    stall: number;
    e1: number | null;
    best: number | null;
    ramp: number | null;
    base: number | null;
    tm: number | null;
    wave: number;
    pains: number;
    n: number;
    floor: number;
    cap: number | null;
    prio?: string | null;
    goal?: string | null;
    goal2?: string | null;
    sig?: (number | null)[];
    was?: Item;
    adj?: number;
}
export interface Session {
    name: string;
    items: Item[];
}
export interface Built {
    program: string;
    n: number;
    sessions: Session[];
    cut: number;
    missing: string[];
    fit: number;
    volume: Record<string, number>;
    minutes: number[];
}
export interface Option extends Built {
    score: number;
    why: string[];
}
export interface Note {
    t: string;
    d: string;
    src: string;
}
export interface Proposal {
    type: "switch" | "goal" | "refit" | "fewer";
    program: string;
    name: string;
    text: string;
    days?: number;
}
/** Состояние идущей программы. Обычный JSON: хранить как есть. */
export interface State {
    program: string;
    n: number;
    sessions: Session[];
    pos: number;
    done: number;
    days: number[];
    start: Day;
    not_before: Day | null;
    last: Day | null;
    deload: number;
    bad: number;
    since_deload: number;
    history: string[];
    proposal: Proposal | null;
    banned: string[];
    attempt: string | null;
    n_from?: number;
    weeks_before?: number;
    snooze?: number;
    try_after?: Day;
    eased_for?: Day;
    eased_k?: number;
    stale?: boolean;
    changes?: string[];
    break_note?: string;
}
export interface Pre {
    sleep_h: number;
    meals: number;
    last_meal_h: number;
    stress: number;
    energy: number;
    pain: number;
    activity: "none" | "light" | "medium" | "hard";
    sore: string[];
    alarm: "none" | "ill" | "heart";
    time: number | null;
    food_kind: "full" | "snack" | null;
    food: string;
}
export interface Ready {
    score: number;
    mode: "full" | "easy" | "postpone" | "stop";
    reasons: string[];
    text: string;
    days?: number;
}
export interface SetLog {
    w: number | null;
    r: number;
}
export interface ItemLog {
    sets: SetLog[];
    rir?: number | null;
    form?: boolean;
    pain?: number;
}
export type Logs = Record<string, ItemLog>;
export interface PlanSet {
    w: number | null;
    r: number;
    top?: boolean;
}
export interface Card {
    ex: string;
    name: string;
    slot: string;
    load: Load;
    pics: number;
    cable: boolean;
    muscles: [string[], string[]];
    cues: string[];
    bad: string;
    start: string;
    breath: string;
    easier: string;
    harder: string;
    skill: number;
}
export interface PlanItem extends Card {
    key: string;
    time: boolean;
    goal: string | null;
    attempt: boolean;
    main: boolean;
    mode: ItemMode;
    lo: number;
    hi: number;
    rir: number;
    rest: number;
    sets: PlanSet[];
    warm: PlanSet[];
    calibrate: boolean;
    add: boolean;
    step: number;
    why: string[];
}
export interface Plan {
    name: string;
    session: number;
    items: PlanItem[];
    minutes: number;
    notes: string[];
    deload: boolean;
    week: number;
}
export interface Decision {
    key: string;
    ex: string;
    name: string;
    act: "skip" | "pain" | "keep" | "found" | "rest" | "back" | "up" | "top" | "swap";
    text: string;
    src: string;
    w: number | null;
    target: number;
    tm: number | null;
}
export interface Upcoming {
    date: Day;
    pos: number;
    name: string;
}
export interface Result {
    head: string;
    decisions: Decision[];
    notes: Note[];
    tonnage: number;
    sets: number;
    plan_sets: number;
    next: Upcoming | null;
    week: number;
    prs: number;
    prev_tonnage?: number | null;
    goals?: {
        lift: string;
        name: string;
        text: string;
    }[];
}
export interface GoalView {
    lift: string;
    name: string;
    w: number | null;
    r: number;
    reps: boolean;
    since: Day | null;
    done: Day | null;
    blocked: string;
    need: number;
    now: number | null;
    source: string | null;
    pts: [Day, number][];
    where: {
        name: string;
        sets: number;
        lo: number;
        hi: number;
        mode: ItemMode;
    }[];
    pct: number | null;
    next: number | null;
    pace: string;
    can_try: boolean;
    pinned: boolean;
    trying: boolean;
}
