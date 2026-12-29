import { LABELS, questions, type Profile as BrainProfile } from '@baza/brain';
import { useMemo, useState } from 'react';
import { kb, spheres, visibleCards, type Level, type Place } from '../content/kb';
import { plural, WEEKDAYS } from '../domain/dates';
import { oldAllowed, answersOf, emptyBrain, knownFromHistory, saveAnswers, syncPlan, type Answers } from '../domain/brain';
import { recover, syncHurts } from '../domain/hurts';
import { isMinor } from '../domain/levels';
import { peakClosed } from '../domain/peak';
import { CHILD_PROGRAM, isBaza, program } from '../domain/programs';
import { getState, setState, useStore } from '../domain/store';
import type { AgeGroup, Goal, Look, Profile, State } from '../domain/types';
import { onPerson, Person } from '../ui/Person';
import { Icon } from '../ui/icons';
import { Option, Screen, Seg, Steps, TopBar } from '../ui/kit';
import { dayPhoto, Photo } from '../ui/Photo';
import { SphereGrid, SphereToggle } from '../ui/SphereTiles';
import { back, go } from '../ui/router';
import { accent, useIsLight } from '../ui/theme';
import { MAX_FOCUS } from './Knowledge';
import { READY } from '../content/spheres';
import { ASK } from '../domain/spheres/ask';
import { KnownLifts, knownProblem, Question, Targets, targetsProblem } from './Quiz';

/** Свои экраны знакомства. Остальные приходят из анкеты пакета под своими именами. */
type Step = string;

export interface Draft {
  age: AgeGroup | null;
  noProgram: boolean;
  /** Взрослый ответил на вопрос и разрешил. Без этого дальше не пускаем, даже по прямой ссылке. */
  consent: boolean;
  gymAdult: boolean;
  a: Answers;
  /** Итог, а не ответы. careful: врач разрешил, план щадящий. back: то же и беречь поясницу. null: ещё не ответили. */
  health: 'ok' | 'careful' | 'back' | 'wait' | null;
  days: number[];
  time: string;
}
/** Программа ребёнка до 14 лет: её открывает взрослый. Пакет рассчитан на 14+. */
const KEY = 'newlife-start';
/** Первую анкету можно закрыть и дописать потом. Правку ответов дальше этого окна не храним: иначе старый черновик перебил бы новые ответы. */
const drafts = () => (getState().profile ? sessionStorage : localStorage);
const dropDraft = () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); };

/** Сферы кроме фитнеса, в которых уже есть карточки. */
const withCards = (minor: boolean) => spheres(minor).filter((x) => x.info && x.cards.length);

/** До 18 лет не спрашиваем о весе тела, внешности, максимумах и целях на рекорд. */
const TEEN_SKIP = new Set(['sex', 'experience', 'layoff', 'known', 'targets', 'priorities', 'style']);
const TEEN_SAME = new Set(['goal', 'recovery', 'sport_days', 'sport_kind']);
const TEEN_GOALS = new Set(['mass', 'strength', 'health']);
const TEEN_NO_EQUIPMENT = new Set(['barbell', 'rack', 'trap_bar']);

export function quiz(d: Draft) {
  const teen = d.age === '14-17';
  return questions.questions(d.a)
    .filter((q) => q.screen !== 'doctor_ok' && !(teen && TEEN_SKIP.has(q.screen)))
    .map((q) => ({
      ...q,
      fields: q.fields.filter((f) => !(teen && (f.id === 'height_cm' || f.id === 'weight_kg' || f.id === 'bar_jump'))).map((f) => {
        if (teen && f.id === 'goal') return { ...f, options: f.options!.filter((o) => TEEN_GOALS.has(String(o.value))) };
        if (teen && f.id === 'equipment') return { ...f, options: f.options!.filter((o) => !TEEN_NO_EQUIPMENT.has(String(o.value))) };
        return f;
      }),
    }))
    .filter((q) => q.fields.length);
}

function order(d: Draft): Step[] {
  if (d.age === null) return ['age', 'goal'];
  if (d.age === 'u14') return d.noProgram ? ['age', 'guardian', 'look'] : ['age', 'guardian', 'spheres', 'health_flags', ...(d.health === 'wait' ? [] : ['days']), 'look'];
  const minor = isMinor(d.age);
  // С чего начать, спрашиваем один раз: пришедший за учёбой не проходит вопросы про зал.
  const from = getState().profile ? [] : ['from'];
  const list = quiz(d).map((q) => q.screen);
  const stop = list.indexOf('health_flags') + 1;
  return ['age', ...(minor ? ['guardian'] : []), ...from, ...(d.health === 'wait' ? list.slice(0, stop) : list), 'spheres', 'look'];
}

const GOAL: Record<BrainProfile['goal'], Goal> = { mass: 'muscle', strength: 'strength', recomp: 'fit', cut: 'lose', health: 'fit' };
const LEVEL: Record<BrainProfile['experience'], Level> = { novice: 'новичок', inter: 'средний', adv: 'продвинутый' };
const placeOf = (x: unknown): Place => (x === 'gym' || x === 'mixed' ? 'зал' : 'дом');

function firstDraft(): Draft {
  const s = getState();
  const p = s.brain?.client.profile;
  const empty: Draft = { age: s.profile?.age ?? null, noProgram: false, consent: false, gymAdult: false, a: {}, health: null, days: [], time: s.plan?.time ?? '18:30' };
  try {
    // Ответы о здоровье в черновик не попадают, поэтому после перезагрузки этот вопрос зададим снова.
    const saved = drafts().getItem(KEY);
    if (saved) return { ...empty, ...JSON.parse(saved), health: null };
  } catch { /* черновик не прочитался: начинаем заново */ }
  if (p) return { ...empty, a: answersOf(p) };
  const known = knownFromHistory(s.workouts);
  for (const k of ['bench', 'squat', 'deadlift'] as const) if (!known[k] && s.profile?.strength?.max[k]) known[k] = { w: Math.round(s.profile.strength.max[k]!), r: 1 };
  return { ...empty, a: Object.keys(known).length ? { known } : {} };
}

/** Записать ответы: из полной анкеты или из правки одного вопроса. Записи тренировок не трогаем никогда. */
export function commit(d: Draft): { problem?: string; pick?: boolean; changes: string[] } {
  const now = Date.now();
  let s = getState();
  const write = (x: Partial<State>) => {
    setState(x);
    // План сфер собираем заново: с новым возрастом часть методов и ответов закрыта.
    if (s.profile?.age !== d.age) setState((q) => ({ spheres: q.spheres && { ...q.spheres, today: null } }));
    // Возраст сменили на подростка: сферы и дела 18+ больше не занимают места.
    if (isMinor(d.age!)) {
      const open = new Set(visibleCards(true).map((c) => c.id)), names = new Set(withCards(true).map((v) => v.name));
      setState((q) => ({ focus: q.focus.filter((f) => names.has(f)), practices: q.practices.map((p) => (open.has(p.card) ? p : { ...p, active: false })) }));
    }
  };
  const base = { age: d.age!, strength: s.profile?.strength ?? null, hadBreak: false, level: 'новичок', goal: 'fit', place: 'дом' } as const;
  if (d.age === 'u14') {
    const access = d.noProgram ? 'cards' : d.health === 'wait' ? 'health' : 'program';
    const plan = access === 'program'
      ? { runId: `r${now}`, programId: CHILD_PROGRAM, days: [...d.days].sort(), time: d.time, weekBase: 0, halfFirstWeek: false, variants: {}, lagging: null } : null;
    write({ profile: { ...base, access }, plan, active: null, hurts: [], peak: null, brain: s.brain && { ...s.brain, client: { ...s.brain.client, profile: null, state: null } } });
    return { changes: [] };
  }
  if (d.health === 'wait') {
    // Программу снимаем, а записи и веса остаются: вернёмся к ним, когда врач разрешит.
    const brain = s.brain && { ...s.brain, client: { ...s.brain.client, state: null } };
    write({ profile: { ...base, access: 'health' }, plan: null, active: null, peak: null, brain });
    return { changes: [] };
  }
  // Грыжу не записываем, а поясницу бережём: это итог, а не болезнь.
  const a = d.health === 'back' ? { ...d.a, limitations: [...new Set([...(d.a.limitations as string[]).filter((x) => x !== 'none'), 'lower_back'])] } : d.a;
  // Сняли отметку с места, которое берегли: прежние упражнения возвращаем так же, как после «Прошло».
  const marked = (a.limitations as string[] | undefined) ?? [];
  for (const h of s.hurts) if (h.ours && h.kind !== 'stop' && !marked.includes(h.place)) { try { s = { ...s, ...recover(s, h.place, now) }; } catch { /* ниже ошибку покажет сама анкета */ } }
  const r = saveAnswers(s.brain ?? emptyBrain(now), a, d.health !== 'ok', now);
  const [bad] = Object.entries(r.errors);
  if (bad) {
    const q = quiz(d).find((x) => x.fields.some((f) => f.id === bad[0]));
    return { problem: q ? `${q.title} ${bad[1]}` : bad[1], changes: [] };
  }
  const p = r.brain.client.profile!;
  const profile: Profile = { ...base, goal: GOAL[p.goal], place: placeOf(p.place), level: LEVEL[p.experience], hadBreak: p.layoff !== 'none', access: 'program' };
  const running = r.brain.client.state;
  // Старая программа живёт, пока человек не выбрал новую: уйти с этого экрана можно без потерь.
  // Стало меньше 18: взрослая программа и её веса не подходят, даже начальная.
  const keepOld = !!s.plan && !isBaza(s.plan.programId) && (!isMinor(d.age!) || (!!s.profile && isMinor(s.profile.age) && oldAllowed(d.age!, s.plan.programId)));
  const plan = running && s.plan ? { ...syncPlan(s.plan, r.brain.client, s.workouts)!, time: d.time } : keepOld ? s.plan : null;
  const next = { ...s, profile, brain: r.brain, plan };
  write({ profile, brain: r.brain, plan, hurts: syncHurts(next), peak: s.peak && plan && !peakClosed(p) ? { ...s.peak, days: plan.days } : null });
  return { pick: true, changes: r.changes };
}

export function Onboarding({ step }: { step: Step }) {
  const [d, setD] = useState<Draft>(firstDraft);
  const { active } = useStore();
  const [problem, setProblem] = useState('');
  const save = (nd: Draft) => {
    setD(nd);
    const { health: _health, a: { health_flags: _flags, doctor_ok: _ok, ...a }, ...rest } = nd;
    try { drafts().setItem(KEY, JSON.stringify({ ...rest, a })); } catch { /* приватный режим: обойдёмся без черновика */ }
  };
  const set = (p: Partial<Draft>) => save({ ...d, ...p });
  const setA = (p: Answers) => set({ a: { ...d.a, ...p } });

  const minor = d.age !== null && isMinor(d.age);
  const screens = useMemo(() => (d.age && d.age !== 'u14' ? quiz(d) : []), [d]);
  const steps = order(d);
  const at = steps.indexOf(step);
  const healthAt = steps.indexOf('health_flags');
  // Обновили страницу посреди знакомства: возвращаем к первому вопросу, на который ещё нет ответа.
  const lost = at < 0 || (step !== 'age' && !d.age) ? 'age' : minor && !d.consent && !d.noProgram && at > steps.indexOf('guardian') ? 'guardian' : d.health === null && !d.noProgram && healthAt >= 0 && at > healthAt ? 'health_flags'
    // Подростку в зале нужен взрослый рядом: по прямой ссылке этот вопрос не обойти.
    : minor && !d.gymAdult && (d.a.place === 'gym' || d.a.place === 'mixed') && steps.includes('place') && at > steps.indexOf('place') ? 'place' : '';
  if (lost) { queueMicrotask(() => go(`start/${lost}`, true)); return null; }

  const goAfter = (p: Partial<Draft>) => {
    const nd = { ...d, ...p };
    save(nd);
    const s = order(nd);
    go(`start/${s[s.indexOf(step) + 1]}`);
  };
  const next = () => goAfter({});
  const answer = (p: Answers) => goAfter({ a: { ...d.a, ...p } });

  const finish = () => {
    const r = commit(d);
    if (r.problem) { setProblem(r.problem); return; }
    dropDraft();
    void navigator.storage?.persist?.();
    go(r.pick ? 'programs/pick' : '', true);
  };

  // Начатую тренировку не теряем: сперва её закончат, потом поменяют ответы.
  if (active) return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <Head t="Сначала закончи тренировку" s="Она записывается по нынешней программе. Потом поменяем ответы и программу." />
      <Bottom onClick={() => go('workout')} label="К тренировке" />
    </Screen>
  );

  const props: StepProps = { d, set, next, goAfter };
  const q = screens.find((x) => x.screen === step);
  return (
    <Screen className="onb">
      <TopBar onBack={() => back(at ? `start/${steps[at - 1]}` : '')} right={<small className="mu">{at + 1} из {steps.length}</small>}>
        <Steps n={at + 1} of={steps.length} />
      </TopBar>
      {step === 'age' && <AgeStep {...props} />}
      {step === 'guardian' && <GuardianStep {...props} />}
      {step === 'from' && <FromStep onBody={next} onLife={() => { setState((q) => ({ spheres: q.spheres && { ...q.spheres, today: null }, profile: { age: d.age!, strength: null, hadBreak: false, level: 'новичок', goal: 'fit', place: 'дом', access: 'life' } })); dropDraft(); go('life', true); }} />}
      {step === 'spheres' && <SpheresStep minor={minor} next={next} />}
      {step === 'health_flags' && <HealthStep {...props} />}
      {step === 'place' && <PlaceStep {...props} minor={minor} />}
      {q && !['health_flags', 'place'].includes(step) && <QuizStep q={q} d={d} set={set} setA={setA} answer={answer} next={next} />}
      {step === 'days' && (
        <>
          <Head t="Когда тренируешься?" s="Выбери 2 или 3 дня, лучше с отдыхом между ними." />
          <DayPicker days={d.days} onChange={(days) => set({ days })} />
          <TimeField time={d.time} set={set} />
          <h2>Что будет на тренировках</h2>
          <div className="topic-grid">{program(CHILD_PROGRAM).days.map((x, i) => (
            <div className="sphere-tile topic-tile day-tile on-photo rise" key={x.name} style={{ '--i': i } as React.CSSProperties}><Photo name={dayPhoto(CHILD_PROGRAM, i)} size="tile" /><b>{x.name}</b><small>{x.exercises.length} {plural(x.exercises.length, 'упражнение', 'упражнения', 'упражнений')}</small></div>
          ))}</div>
          <p className="note">До 14 лет программа одна: 1–2 подхода, свой вес, чистая техника. Она ждёт проверки тренера.</p>
          <Bottom disabled={![2, 3].includes(d.days.length)} onClick={next} label={[2, 3].includes(d.days.length) ? 'Дальше' : 'Нужно 2 или 3 дня'} />
        </>
      )}
      {step === 'look' && <><LookPicker />{problem && <p className="note" role="alert">{problem}</p>}<Bottom onClick={finish} label={d.age === 'u14' || d.health === 'wait' ? 'Готово' : 'Подобрать программу'} /></>}
    </Screen>
  );
}

interface StepProps { d: Draft; set: (p: Partial<Draft>) => void; next: () => void; goAfter: (p: Partial<Draft>) => void }

const Head = ({ t, s }: { t: string; s?: string }) => <div className="head"><h1>{t}</h1>{s && <p>{s}</p>}</div>;
const Bottom = ({ onClick, disabled, label = 'Дальше' }: { onClick: () => void; disabled?: boolean; label?: string }) => (
  <div className="bottom"><button type="button" className="btn" disabled={disabled} onClick={onClick}>{label}</button></div>
);
const TimeField = ({ time, set }: { time: string; set: (p: Partial<Draft>) => void }) => (
  <label className="field">Время<input type="time" value={time} onChange={(e) => e.target.value && set({ time: e.target.value })} /></label>
);

type Screen_ = ReturnType<typeof quiz>[number];
const GOAL_PHOTO: Record<string, string> = { mass: 'dumbbell', strength: 'deadlift', recomp: 'lunge', cut: 'food', health: 'warmup' };
const GOAL_SUB: Record<string, string> = {
  mass: 'Больше подходов на каждую группу', strength: 'Поднимать больше в базовых упражнениях', recomp: 'Меньше лишнего, больше силы',
  cut: 'Без голода и цели по весу: сила, белок, сон', health: 'Двигаться регулярно и чувствовать себя бодро',
};
/** Пол выбирает и человека на фото. Поменять можно на последнем шаге. */
const figure = (v: unknown) => setState((s) => ({ look: { ...s.look, figure: v === 'f' ? 'female' : 'male' } }));

export function QuizStep({ q, d, set, setA, answer, next }: { q: Screen_; d: Draft; set: StepProps['set']; setA: (p: Answers) => void; answer: (p: Answers) => void; next: () => void }) {
  const { a } = d;
  const [f] = q.fields;
  const teen = d.age === '14-17';
  // Рамки до 18 лет одни для всех: говорим прямо, что ответ программу не меняет.
  const same = teen && (TEEN_SAME.has(q.screen) ? 'До 18 лет программа начальная у всех, и этот ответ её не меняет. Так безопаснее.' : q.screen === 'schedule' ? 'До 18 лет программа на 40 минут и на 90 одинаковая: длиннее тренироваться пока не нужно.' : '');
  const head = <><Head t={q.title} s={q.why} />{same && <p className="note">{same}</p>}</>;
  // Один вопрос с одним ответом: сразу идём дальше, лишняя кнопка не нужна.
  if (q.fields.length === 1 && f.type === 'single') return (
    <>
      {head}
      {f.options!.map((o) => (
        <Option key={String(o.value)} on={a[f.id] === o.value} photo={q.screen === 'goal' ? GOAL_PHOTO[String(o.value)] : undefined} title={o.label}
          sub={q.screen === 'goal' ? GOAL_SUB[String(o.value)] : o.hint} onClick={() => { if (f.id === 'sex') figure(o.value); answer({ [f.id]: o.value }); }} />
      ))}
    </>
  );
  if (q.screen === 'known') {
    const bad = knownProblem(a);
    const any = Object.values((a.known ?? {}) as Record<string, { w?: number | null }>).some((x) => x.w);
    return <>{head}<KnownLifts f={f} a={a} set={setA} /><p className="note" role="status">{bad}</p><Bottom disabled={!!bad} onClick={next} label={any ? 'Дальше' : 'Пропустить'} /></>;
  }
  if (q.screen === 'targets') {
    const bad = targetsProblem(a);
    const any = Object.values((a.targets ?? {}) as Record<string, { r?: number | null }>).some((x) => x.r);
    return <>{head}<Targets lifts={f.lifts!} a={a} set={setA} /><p className="note" role="status">{bad}</p><Bottom disabled={!!bad} onClick={next} label={any ? 'Дальше' : 'Пропустить'} /></>;
  }
  const bad = ageProblem(d) || q.fields.map((x) => outOf(x, a[x.id])).find(Boolean) || '';
  const preset = q.screen === 'equipment' && (a.place === 'outdoor' ? questions.PRESETS.outdoor : a.place === 'home' ? null : questions.PRESETS.gym);
  return (
    <>
      {head}
      {preset && <button type="button" className="btn second" onClick={() => setA({ equipment: preset.filter((x) => !teen || !TEEN_NO_EQUIPMENT.has(x)) })}>{a.place === 'outdoor' ? 'Обычная площадка' : 'Обычный зал: отметить всё'}</button>}
      {q.fields.map((x) => (x.id === 'days'
        ? <fieldset key={x.id}><legend>{x.label}</legend><DayPicker days={(a.days as number[]) ?? []} onChange={(days) => setA({ days })} /></fieldset>
        : <Question key={x.id} f={x} a={a} set={setA} solo={q.fields.length === 1 && (x.options?.length ?? 0) < 12} />))}
      {q.screen === 'schedule' && <TimeField time={d.time} set={set} />}
      {q.screen === 'limitations' && <p className="note">Это запомним на телефоне: по этим местам план выбирает упражнения. Никуда не отправляем.</p>}
      {q.screen === 'schedule' && tight((a.days as number[]) ?? []) && <p className="note" role="status">Дни стоят подряд. Мышцам лучше хотя бы день отдыха между тренировками.</p>}
      {q.screen === 'limitations' && ((a.limitations as string[]) ?? []).length > 3 && <p className="note" role="status">Беспокоит сразу много мест. Покажись врачу до начала, а план соберём осторожный.</p>}
      {bad && <p className="note" role="status">{bad}</p>}
      <Bottom disabled={!!bad || !questions.answered(q.fields, a)} onClick={next}
        label={q.fields.every((x) => x.optional) && q.fields.every((x) => a[x.id] == null) ? 'Пропустить' : 'Дальше'} />
    </>
  );
}
/** Две или три тренировки, и какие-то из них подряд. */
const tight = (d: number[]) => d.length > 1 && d.length < 4 && d.some((x) => d.includes((x + 1) % 7));
const outOf = (f: Screen_['fields'][number], v: unknown) =>
  f.type === 'number' && typeof v === 'number' && (v < f.min! || v > f.max!) ? `${f.label}: от ${String(f.min).replace('.', ',')} до ${f.max}.` : '';
function ageProblem(d: Draft): string {
  const age = d.a.age;
  if (typeof age !== 'number') return '';
  if (!Number.isInteger(age)) return 'Возраст впиши целым числом.';
  if (d.age === '18+' ? age < 18 : age < 14 || age > 17) return `Ты выбрал другой возраст: ${d.age === '18+' ? '18 или больше' : 'от 14 до 17'}. Вернись и поменяй ответ.`;
  return '';
}

function AgeStep({ d, goAfter }: StepProps) {
  const pick = (age: AgeGroup) => goAfter({ age, noProgram: false, consent: false, health: null, ...(age !== d.age && { a: {}, gymAdult: false }) });
  return (
    <>
      <Head t="Сколько тебе лет?" s="Нагрузка для подростков и взрослых разная." />
      <Option on={d.age === '18+'} title="18 или больше" onClick={() => pick('18+')} />
      <Option on={d.age === '14-17'} title="От 14 до 17" onClick={() => pick('14-17')} />
      <Option on={d.age === 'u14'} title="Меньше 14" onClick={() => pick('u14')} />
    </>
  );
}

function GuardianStep({ d, goAfter }: StepProps) {
  const [q] = useState(() => [12 + Math.floor(Math.random() * 7), 6 + Math.floor(Math.random() * 3)]);
  const [answer, setAnswer] = useState('');
  const [agree, setAgree] = useState(false);
  const young = d.age === 'u14';
  const ok = agree && Number(answer) === q[0] * q[1];
  return (
    <>
      <Head t={young ? 'Позови взрослого' : 'Нужно согласие родителей'}
        s={young ? 'До 14 лет программу открывает родитель или опекун.' : 'Покажи приложение родителю или опекуну. Дальше отвечайте вместе.'} />
      <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>Я родитель или опекун и разрешаю пользоваться приложением и начальными программами</span></label>
      <label className="field">Чтобы ребёнок не ответил за вас: сколько будет {q[0]} × {q[1]}?
        <input inputMode="numeric" autoComplete="off" value={answer} onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))} /></label>
      <p className="note">Острая боль означает стоп. Максимальные веса и работа до отказа до 18 лет закрыты.</p>
      <div className="bottom">
        <button type="button" className="btn" disabled={!ok} onClick={() => goAfter({ noProgram: false, consent: true })}>Разрешаю</button>
        {young && <button type="button" className="btn ghost" onClick={() => goAfter({ noProgram: true, consent: false })}>Без программы, только знания</button>}
      </div>
    </>
  );
}

function FromStep({ onBody, onLife }: { onBody: () => void; onLife: () => void }) {
  return (
    <>
      <Head t="С чего начнём?" s="Второе можно добавить в любой день." />
      <PlaceCard on={false} photo="body" title="Тренировки" sub="Программа под опыт, место и дни" onClick={onBody} />
      <PlaceCard on={false} photo="study" title="Моя неделя" sub={READY.map((id) => ASK[id].name.toLowerCase()).join(', ').replace(/^./, (x) => x.toUpperCase())} onClick={onLife} />
    </>
  );
}
export function SpheresStep({ minor, next }: { minor: boolean; next: () => void }) {
  const { focus } = useStore();
  const flip = (n: string) => setState({ focus: focus.includes(n) ? focus.filter((f) => f !== n) : [...focus, n].slice(-MAX_FOCUS) });
  return (
    <>
      <Head t="Что прокачаем кроме тела?" s="Выбери одну или две сферы. Остальные всегда открыты." />
      <SphereGrid>{withCards(minor).map((x, i) => (
        <SphereToggle key={x.name} name={x.name} i={i} on={focus.includes(x.name)} onClick={() => flip(x.name)} />
      ))}</SphereGrid>
      <Bottom onClick={next} label={focus.length ? `Дальше, выбрано ${focus.length}` : 'Пока только тело'} />
    </>
  );
}

function PlaceCard({ on, photo, title, sub, onClick }: { on: boolean; photo: string; title: string; sub: string; onClick: () => void }) {
  return (
    <button type="button" className="place on-photo rise" aria-pressed={on} onClick={onClick}>
      <Photo name={photo} size="hero" />
      {on && <i className="tile-check"><Icon n="check" s={16} w={2.8} /></i>}
      <b>{title}</b><small>{sub}</small>
    </button>
  );
}

const PLACES: [string, string, string, string][] = [
  ['gym', 'bar', 'В зале', 'Тренажёры, гантели, штанга'],
  ['home', 'pushup', 'Дома', 'Свой вес, резинка, гантели'],
  ['outdoor', 'pull', 'На площадке', 'Турник и брусья'],
  ['mixed', 'dumbbell', 'В разных местах', 'То зал, то дом или улица'],
];
export function PlaceStep({ d, set, goAfter, minor }: StepProps & { minor: boolean }) {
  const inGym = d.a.place === 'gym' || d.a.place === 'mixed';
  const pick = (place: string) => ({ a: { ...d.a, place, ...(place !== d.a.place && { equipment: undefined }) } });
  return (
    <>
      <Head t="Где будешь тренироваться?" s="Дальше отметишь, что там есть. В плане будет только это." />
      {PLACES.map(([id, photo, title, sub]) => (
        <PlaceCard key={id} on={d.a.place === id} photo={photo} title={title} sub={minor && id === 'gym' ? 'Тренажёры и гантели' : sub}
          onClick={() => (minor && (id === 'gym' || id === 'mixed') ? set(pick(id)) : goAfter(pick(id)))} />
      ))}
      {minor && inGym && (
        <>
          <label className="check"><input type="checkbox" checked={d.gymAdult} onChange={(e) => set({ gymAdult: e.target.checked })} />
            <span>В зале со мной всегда будет тренер или взрослый, который знает технику</span></label>
          <Bottom disabled={!d.gymAdult} onClick={() => goAfter({})} />
        </>
      )}
    </>
  );
}

/** Наши вопросы, которых нет в анкете пакета: обмороки, другие болезни, лекарства, запрет врача. Тексты из базы знаний. */
const MORE = [2, 3, 4, 7].map((i) => kb.health_screening.questions[i]);
const PREGNANT = 'pregnancy';
const HERNIA = 'hernia';

export function HealthStep({ d, goAfter }: StepProps) {
  const [marked, setMarked] = useState<string[]>([]);
  const [ask, setAsk] = useState(false);
  const child = d.age === 'u14';
  const list: [string, string][] = child
    ? kb.health_screening.questions.filter((q) => !q.startsWith('Беременна')).map((q) => [q, q])
    : [...Object.entries(LABELS.health).map(([k, t]): [string, string] => [k, HEALTH[k] ?? t]), ...MORE.map((q): [string, string] => [q, q])];
  if (ask) {
    const never = marked.includes(PREGNANT);
    return (
      <>
        <Head t="Сначала поговори с врачом" s={never
          ? 'Во время беременности и в первые месяцы после родов программу составляет врач или специалист, который тебя видит. Карточки знаний открыты все.'
          : 'Спроси, какая нагрузка тебе подходит. С его разрешением дадим щадящий план: больше запас, меньше подходов, без тяжёлых повторов.'} />
        <div className="bottom">
          {!never && <button type="button" className="btn" onClick={() => goAfter({ health: marked.includes(HERNIA) ? 'back' : 'careful' })}>Врач уже разрешил нагрузку</button>}
          <button type="button" className={never ? 'btn' : 'btn ghost'} onClick={() => goAfter({ health: 'wait' })}>Пока только знания</button>
        </div>
      </>
    );
  }
  return (
    <>
      <Head t="Как здоровье?" s="Отметь всё, что про тебя. Сами ответы не сохраняем, только итог: обычный план, щадящий или сначала к врачу." />
      <div className="checks">
        {list.map(([k, t]) => (
          <label className="check" key={k}>
            <input type="checkbox" checked={marked.includes(k)} onChange={(e) => setMarked(e.target.checked ? [...marked, k] : marked.filter((x) => x !== k))} />
            <span>{t}</span>
          </label>
        ))}
      </div>
      <Bottom label={marked.length ? 'Дальше' : 'Ничего из этого'} onClick={() => (marked.length ? setAsk(true) : goAfter({ health: 'ok' }))} />
    </>
  );
}
/** Полные формулировки из анкеты пакета вместо коротких подписей. */
const HEALTH = Object.fromEntries(
  questions.questions({}).find((q) => q.screen === 'health_flags')!.fields[0].options!.map((o) => [String(o.value), o.label]),
);

export function DayPicker({ days, onChange, label = 'Дни тренировок' }: { days: number[]; onChange: (d: number[]) => void; label?: string }) {
  return (
    <div className="days" role="group" aria-label={label}>
      {WEEKDAYS.map((t, i) => (
        <button type="button" key={t} aria-pressed={days.includes(i)}
          onClick={() => onChange(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])}>{t}</button>
      ))}
    </div>
  );
}

export function LookPicker() {
  const { look } = useStore();
  const light = useIsLight(look);
  const set = (p: Partial<Look>) => setState({ look: { ...look, ...p } });
  const colors: [Look['color'], string][] = [['lime', 'Лайм'], ['fire', 'Огонь'], ['ice', 'Лёд']];
  return (
    <>
      <h1>Выбери свой стиль</h1>
      <section className="look-preview" aria-label="Пример" style={onPerson(look)}>
        <Person look={look} />
        <div className="look-side"><div><b className="big-num">7</b><small>тренировок из&nbsp;12</small></div><span className="btn fake" aria-hidden="true">Начать</span></div>
      </section>
      <fieldset className="colors">
        <legend>Цвет</legend>
        <div>{colors.map(([c, t]) => (
          <button type="button" key={c} aria-pressed={look.color === c} onClick={() => set({ color: c })}>
            <i style={{ background: accent(c, light) }} />{t}{look.color === c && <Icon n="check" s={16} />}
          </button>
        ))}</div>
      </fieldset>
      <Seg label="Тема" value={look.mode} onChange={(mode) => set({ mode })} options={[['dark', 'Тёмная'], ['light', 'Светлая'], ['auto', 'Как в телефоне']] as const} />
      <Seg label="Кто на фото" value={look.figure} onChange={(figure) => set({ figure })} options={[['male', 'Мужчина'], ['female', 'Женщина']] as const} />
    </>
  );
}
