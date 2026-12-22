import { useMemo, useState } from 'react';
import { kb, spheres, type Level, type Place } from '../content/kb';
import { plural, WEEKDAYS } from '../domain/dates';
import { availablePrograms, estimateMax, isMinor, levelFor, recommend, type LevelAnswers } from '../domain/levels';
import { program } from '../domain/programs';
import { setState, useStore } from '../domain/store';
import type { AgeGroup, Goal, Lift, Look, Plan, Profile } from '../domain/types';
import { Figure } from '../ui/Figure';
import { Icon } from '../ui/icons';
import { NumberField, Option, Screen, Seg, Steps, TopBar } from '../ui/kit';
import { dayPhoto, Photo } from '../ui/Photo';
import { SphereGrid, SphereToggle } from '../ui/SphereTiles';
import { back, go } from '../ui/router';
import { accent, useIsLight } from '../ui/theme';
import { MAX_FOCUS } from './Knowledge';

type Step = 'age' | 'guardian' | 'goal' | 'spheres' | 'place' | 'level' | 'strength' | 'health' | 'program' | 'days' | 'look';

interface LiftDraft { kg: number | null; reps: number | null }
interface Draft {
  age: AgeGroup | null;
  noProgram: boolean;
  goal: Goal | null;
  place: Place | null;
  gymAdult: boolean;
  answers: Partial<LevelAnswers>;
  bodyKg: number | null;
  sex: 'men' | 'women' | null;
  lifts: Record<Lift, LiftDraft>;
  access: Profile['access'];
  programId: string | null;
  days: number[];
  time: string;
}
const EMPTY_LIFT: LiftDraft = { kg: null, reps: null };

const DEFAULT_DAYS: Record<number, number[]> = { 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] };
const GOALS: [Goal, string, string, string][] = [
  ['strength', 'Стать сильнее', 'Поднимать больше в базовых упражнениях', 'deadlift'],
  ['muscle', 'Набрать мышцы', 'Больше подходов на каждую группу', 'dumbbell'],
  ['fit', 'Быть в форме', 'Тренироваться регулярно и чувствовать себя бодро', 'lunge'],
  ['lose', 'Похудеть', 'Без голода и цели по весу: сила, белок, сон', 'food'],
];

/** Сферы кроме фитнеса, в которых уже есть карточки. */
const withCards = (minor: boolean) => spheres(minor).filter((x) => x.info && x.cards.length);

function order(d: Draft): Step[] {
  const minor = d.age !== null && isMinor(d.age);
  if (d.age === 'u14' && d.noProgram) return ['age', 'guardian', 'look'];
  const s: Step[] = ['age'];
  if (minor) s.push('guardian');
  s.push('goal');
  if (withCards(minor).length) s.push('spheres');
  if (d.age !== 'u14') s.push('place');
  if (!minor) {
    s.push('level');
    if ((d.answers.months ?? 1) > 1) s.push('strength');
  }
  s.push('health');
  if (d.access === 'program') s.push('program', 'days');
  s.push('look');
  return s;
}

export function Onboarding({ step }: { step: Step }) {
  const { profile, plan } = useStore();
  const [d, setD] = useState<Draft>(() => ({
    age: profile?.age ?? null,
    noProgram: false,
    goal: profile?.goal ?? null,
    place: profile?.place ?? null,
    gymAdult: false,
    answers: {},
    bodyKg: null,
    sex: null,
    lifts: { bench: EMPTY_LIFT, squat: EMPTY_LIFT, deadlift: EMPTY_LIFT },
    access: 'program',
    programId: null,
    days: [],
    time: plan?.time ?? '18:30',
  }));
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));

  const minor = d.age !== null && isMinor(d.age);
  const place: Place = d.age === 'u14' ? 'дом' : (d.place ?? 'зал');
  const strength = useMemo(() => {
    const max: Partial<Record<Lift, number>> = {};
    for (const [k, v] of Object.entries(d.lifts) as [Lift, LiftDraft][]) if (v.kg && v.reps) max[k] = estimateMax(v.kg, v.reps);
    return Object.keys(max).length ? { bodyKg: d.bodyKg ?? 0, sex: d.sex, max } : null;
  }, [d.bodyKg, d.sex, d.lifts]);
  const answered = d.answers.months && d.answers.break && d.answers.technique;
  const level: Level = minor ? 'новичок' : answered ? levelFor(d.answers as LevelAnswers, strength) : (profile?.level ?? 'новичок');
  const programId = d.programId ?? recommend(d.age ?? '18+', level, place, d.goal ?? 'fit');
  const chosen = program(programId);
  const days = chosen.perWeek.includes(d.days.length) ? d.days : [];

  const steps = order(d);
  const at = steps.indexOf(step);
  // Обновили страницу посреди знакомства: ответы не сохраняем, начинаем сначала.
  const lost = at < 0 || (step !== 'age' && !d.age);
  if (lost) { queueMicrotask(() => go('start/age', true)); return null; }

  const next = () => go(`start/${steps[at + 1]}`);
  const goAfter = (p: Partial<Draft>) => {
    const nd = { ...d, ...p };
    setD(nd);
    const s = order(nd);
    go(`start/${s[s.indexOf(step) + 1]}`);
  };

  const finish = () => {
    const access = d.age === 'u14' && d.noProgram ? 'cards' : d.access;
    const newProfile: Profile = {
      age: d.age!, goal: d.goal ?? 'fit', place, level, hadBreak: (d.answers.break ?? 4) < 4, strength: strength ?? profile?.strength ?? null, access,
    };
    const newPlan: Plan | null = access === 'program'
      ? {
          runId: `r${Date.now()}`, programId, days: [...days].sort(), time: d.time, weekBase: 0,
          halfFirstWeek: !chosen.beginner && newProfile.hadBreak, variants: {}, lagging: null,
        }
      : null;
    setState({ profile: newProfile, plan: newPlan, active: null });
    void navigator.storage?.persist?.();
    go('', true);
  };

  const props: StepProps = { d, set, next, goAfter };
  return (
    <Screen className="onb">
      <TopBar onBack={() => (at === 0 ? go('', true) : back(`start/${steps[at - 1]}`))} right={<small className="mu">{at + 1} из {steps.length}</small>}>
        <Steps n={at + 1} of={steps.length} />
      </TopBar>
      {step === 'age' && <AgeStep {...props} />}
      {step === 'guardian' && <GuardianStep {...props} />}
      {step === 'goal' && (
        <>
          <Head t="Чего хочешь добиться?" />
          {GOALS.filter(([g]) => !(minor && g === 'lose')).map(([g, t, s, i]) => (
            <Option key={g} on={d.goal === g} photo={i} title={t} sub={s} onClick={() => goAfter({ goal: g, programId: null })} />
          ))}
        </>
      )}
      {step === 'spheres' && <SpheresStep minor={minor} next={next} />}
      {step === 'place' && <PlaceStep {...props} minor={minor} />}
      {step === 'level' && (
        <>
          <Head t="Какой у тебя опыт?" s="От ответов зависит нагрузка. Опытным даём тяжёлые программы." />
          {kb.levels.questions.map((q) => (
            <fieldset className="chips" key={q.id}>
              <legend>{q.text}</legend>
              <div>
                {q.scores.map(([t, score]) => (
                  <button type="button" key={t} aria-pressed={d.answers[q.id] === score}
                    onClick={() => set({ answers: { ...d.answers, [q.id]: score }, programId: null })}>{t}</button>
                ))}
              </div>
            </fieldset>
          ))}
          <Bottom disabled={!answered} onClick={next} />
        </>
      )}
      {step === 'strength' && <StrengthStep {...props} />}
      {step === 'health' && <HealthStep {...props} />}
      {step === 'program' && (
        <>
          <Head t={minor ? 'Твоя программа' : `Твой уровень: ${level}`} s={minor
            ? 'До 18 лет мы даём начальную программу: 1–2 подхода, лёгкий вес, чистая техника.'
            : `Мы предлагаем первую программу. Можешь взять другую${level === 'продвинутый' ? '' : ', в том числе на уровень выше'}.`} />
          {[...availablePrograms(d.age!, level, place)]
            .sort((a, b) => Number(b.id === recommend(d.age!, level, place, d.goal ?? 'fit')) - Number(a.id === recommend(d.age!, level, place, d.goal ?? 'fit')))
            .map((p) => (
              <Option key={p.id} on={p.id === programId} photo={dayPhoto(p.id, 0)} title={p.title} onClick={() => set({ programId: p.id, days: [] })}
                sub={`${p.level}, ${p.weeks} ${plural(p.weeks, 'неделя', 'недели', 'недель')}${p.equipment ? `. ${p.equipment}` : ''}`} />
            ))}
          {d.goal === 'lose' && <p className="note">Приложение не ставит цель по весу и не считает калории. Смотрим на силу и самочувствие.</p>}
          <p className="note">Программы составлены по исследованиям и ждут проверки тренера.</p>
          <Bottom onClick={() => { set({ programId, days: DEFAULT_DAYS[chosen.perWeek.at(-1)!] }); next(); }} />
        </>
      )}
      {step === 'days' && (
        <>
          <Head t="Когда тренируешься?" s={chosen.perWeek.length > 1
            ? 'Выбери 2 или 3 дня, лучше с отдыхом между ними.'
            : `В этой программе ${chosen.perWeek[0]} ${plural(chosen.perWeek[0], 'тренировка', 'тренировки', 'тренировок')} в неделю.`} />
          <DayPicker days={d.days} onChange={(v) => set({ days: v })} />
          <label className="field">Время<input type="time" value={d.time} onChange={(e) => e.target.value && set({ time: e.target.value })} /></label>
          <h2>Что будет на тренировках</h2>
          <div className="topic-grid">{chosen.days.map((x, i) => (
            <div className="sphere-tile topic-tile day-tile on-photo rise" key={x.name} style={{ '--i': i } as React.CSSProperties}><Photo name={dayPhoto(chosen.id, i)} size="tile" /><b>{x.name}</b><small>{x.exercises.length} {plural(x.exercises.length, 'упражнение', 'упражнения', 'упражнений')}</small></div>
          ))}</div>
          <p className="note">Заранее выбранные день и время помогают не бросить. Поменять их можно когда угодно.</p>
          <Bottom disabled={!days.length} onClick={next}
            label={days.length ? 'Дальше' : `Нужно ${chosen.perWeek.join(' или ')} ${plural(chosen.perWeek.at(-1)!, 'день', 'дня', 'дней')}`} />
        </>
      )}
      {step === 'look' && <><LookPicker /><Bottom onClick={finish} label="Готово" /></>}
    </Screen>
  );
}

interface StepProps { d: Draft; set: (p: Partial<Draft>) => void; next: () => void; goAfter: (p: Partial<Draft>) => void }

const Head = ({ t, s }: { t: string; s?: string }) => <div className="head"><h1>{t}</h1>{s && <p>{s}</p>}</div>;
const Bottom = ({ onClick, disabled, label = 'Дальше' }: { onClick: () => void; disabled?: boolean; label?: string }) => (
  <div className="bottom"><button type="button" className="btn" disabled={disabled} onClick={onClick}>{label}</button></div>
);

function AgeStep({ d, goAfter }: StepProps) {
  const pick = (age: AgeGroup) => goAfter({ age, noProgram: false, programId: null, access: 'program', ...(age !== d.age && { place: null, goal: null }) });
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
        <span>Я родитель или опекун и разрешаю тренироваться по начальной программе</span></label>
      <label className="field">Чтобы ребёнок не ответил за вас: сколько будет {q[0]} × {q[1]}?
        <input inputMode="numeric" autoComplete="off" value={answer} onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))} /></label>
      <p className="note">Острая боль означает стоп. Максимальные веса и работа до отказа до 18 лет закрыты.</p>
      <div className="bottom">
        <button type="button" className="btn" disabled={!ok} onClick={() => goAfter({ noProgram: false })}>Разрешаю</button>
        {young && <button type="button" className="btn ghost" onClick={() => goAfter({ noProgram: true })}>Без программы, только знания</button>}
      </div>
    </>
  );
}

function SpheresStep({ minor, next }: { minor: boolean; next: () => void }) {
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

function PlaceStep({ d, set, goAfter, minor }: StepProps & { minor: boolean }) {
  const blocked = minor && d.place === 'зал' && !d.gymAdult;
  return (
    <>
      <Head t="Где будешь тренироваться?" s="Место можно сменить позже в настройках." />
      <PlaceCard on={d.place === 'зал'} photo="bar" title="В зале" sub="Тренажёры, гантели, штанга"
        onClick={() => (minor ? set({ place: 'зал', programId: null }) : goAfter({ place: 'зал', programId: null }))} />
      <PlaceCard on={d.place === 'дом'} photo="pushup" title="Дома" sub={minor ? 'Свой вес, резинка или рюкзак' : 'Свой вес, резинка или рюкзак. Опытным нужен турник'}
        onClick={() => goAfter({ place: 'дом', programId: null })} />
      {minor && d.place === 'зал' && (
        <>
          <label className="check"><input type="checkbox" checked={d.gymAdult} onChange={(e) => set({ gymAdult: e.target.checked })} />
            <span>В зале со мной всегда будет тренер или взрослый, который знает технику</span></label>
          <Bottom disabled={blocked} onClick={() => goAfter({})} />
        </>
      )}
    </>
  );
}

const LIFTS: [Lift, string][] = [['bench', 'Жим лёжа'], ['squat', 'Присед'], ['deadlift', 'Становая тяга']];

function StrengthStep({ d, set, next }: StepProps) {
  const lift = (k: Lift, p: Partial<LiftDraft>) => set({ lifts: { ...d.lifts, [k]: { ...d.lifts[k], ...p } }, programId: null });
  const any = LIFTS.some(([k]) => d.lifts[k].kg || d.lifts[k].reps);
  const badReps = LIFTS.some(([k]) => d.lifts[k].reps !== null && (d.lifts[k].reps! < 3 || d.lifts[k].reps! > 8));
  const half = LIFTS.some(([k]) => !d.lifts[k].kg !== !d.lifts[k].reps);
  const problem = badReps ? 'Нужен подход на 3–8 повторов.' : half ? 'Заполни и вес, и повторы.' : '';
  const tip = any && d.sex && !d.bodyKg ? 'Добавь свой вес, если хочешь уточнить и уровень. Стартовые веса посчитаем и без него.' : '';
  return (
    <>
      <Head t="Какие веса берёшь?" s="Необязательно. Поможет точнее определить уровень и начать с верного веса." />
      <Seg label="Пороги силы" value={d.sex ?? ''} onChange={(v) => set({ sex: v === '' ? null : v, programId: null })}
        options={[['men', 'Мужские'], ['women', 'Женские'], ['', 'Не учитывать']] as const} />
      <div className="lift"><span>Твой вес</span><NumberField label="Твой вес, кг" placeholder="кг" value={d.bodyKg} onChange={(v) => set({ bodyKg: v || null, programId: null })} /></div>
      {LIFTS.map(([k, t]) => (
        <div className="lift" key={k}>
          <span>{t}</span>
          <NumberField label={`${t}: вес, кг`} placeholder="кг" value={d.lifts[k].kg} onChange={(v) => lift(k, { kg: v || null })} />
          <NumberField label={`${t}: повторы`} placeholder="раз" value={d.lifts[k].reps} onChange={(v) => lift(k, { reps: Math.round(v) || null })} />
        </div>
      ))}
      <p className="note" role="status">{problem || tip || 'Впиши последний тяжёлый подход на 3–8 повторов. Максимум на один раз проверять не нужно.'}</p>
      <Bottom disabled={!!problem} onClick={next} label={any ? 'Дальше' : 'Пропустить'} />
    </>
  );
}

function HealthStep({ d, goAfter }: StepProps) {
  const [marked, setMarked] = useState<number[]>([]);
  const [ask, setAsk] = useState(false);
  if (ask) return (
    <>
      <Head t="Сначала поговори с врачом" s="Спроси, какая нагрузка тебе подходит. До этого программу не открываем, а карточки знаний доступны все." />
      <div className="bottom">
        <button type="button" className="btn" onClick={() => goAfter({ access: 'program' })}>Врач уже разрешил нагрузку</button>
        <button type="button" className="btn ghost" onClick={() => goAfter({ access: 'health' })}>Пока только знания</button>
      </div>
    </>
  );
  return (
    <>
      <Head t="Как здоровье?" s="Отметь всё, что про тебя. Сами ответы не сохраняем, только итог: можно начинать или сначала к врачу." />
      <div className="checks">
        {kb.health_screening.questions.map((q, i) => (d.age === 'u14' && q.startsWith('Беременна') ? null : (
          <label className="check" key={q}>
            <input type="checkbox" checked={marked.includes(i)}
              onChange={(e) => setMarked(e.target.checked ? [...marked, i] : marked.filter((x) => x !== i))} />
            <span>{q}</span>
          </label>
        )))}
      </div>
      <Bottom label={marked.length ? 'Дальше' : 'Ничего из этого'} onClick={() => (marked.length ? setAsk(true) : goAfter({ access: 'program' }))} />
    </>
  );
}

export function DayPicker({ days, onChange }: { days: number[]; onChange: (d: number[]) => void }) {
  return (
    <div className="days" role="group" aria-label="Дни тренировок">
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
      <section className="look-preview" aria-label="Пример">
        <div className="glow" />
        <Figure look={look} level={() => 1} />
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
      <Seg label="Фигура" value={look.figure} onChange={(figure) => set({ figure })} options={[['male', 'Мужская'], ['female', 'Женская']] as const} />
    </>
  );
}
