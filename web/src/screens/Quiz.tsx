import type { questions } from '@baza/brain';
import type { Answers } from '../domain/brain';
import { goalLifts } from '../domain/goals';
import { NumberField } from '../ui/kit';

export type Field = ReturnType<typeof questions.preQuestions>[number];
type Set = (p: Answers) => void;
type Pair = { w?: number | null; r?: number | null };

/** Нажали вариант: «ничего» снимает остальные, лишнее сверх предела вытесняет самый старый ответ. */
function flip(f: Field, now: unknown, v: unknown): unknown[] {
  const list = Array.isArray(now) ? now : [];
  if (v === f.none) return [v];
  const rest = list.filter((x) => x !== f.none);
  const next = rest.includes(v) ? rest.filter((x) => x !== v) : [...rest, v];
  return f.maxChoices ? next.slice(-f.maxChoices) : next;
}

/** Один вопрос анкеты или проверки перед тренировкой. Тексты и варианты приходят из пакета. */
export function Question({ f, a, set, solo = false }: { f: Field; a: Answers; set: Set; solo?: boolean }) {
  const v = a[f.id];
  if (f.type === 'number') return (
    <div className="lift"><span>{f.label}{f.hint && <small className="mu">{f.hint}</small>}</span>
      <NumberField label={`${f.label}, ${f.unit}`} placeholder={f.unit} value={(v as number | null) ?? null} onClear={() => set({ [f.id]: undefined })} onChange={(x) => set({ [f.id]: x })} /></div>
  );
  if (f.type === 'scale') return (
    <fieldset className="rir scale">
      <legend>{f.label}</legend>
      <div>{f.options!.map((o) => <button type="button" key={String(o.value)} aria-pressed={v === o.value} onClick={() => set({ [f.id]: o.value })}>{o.label}</button>)}</div>
      {f.from && <p className="mu between"><span>{f.from}</span><span>{f.to}</span></p>}
    </fieldset>
  );
  const many = f.type === 'multi';
  const on = (x: unknown) => (many ? Array.isArray(v) && v.includes(x) : f.optional && x === null ? v == null : v === x);
  return (
    <fieldset className={solo ? 'chips one' : 'chips'}>
      <legend className={solo ? 'sr' : undefined}>{f.label}</legend>
      <div>{f.options!.map((o) => (
        <button type="button" key={String(o.value)} aria-pressed={on(o.value)} onClick={() => set({ [f.id]: many ? flip(f, v, o.value) : o.value })}>
          {o.label}{o.hint && <small>{o.hint}</small>}
        </button>
      ))}</div>
    </fieldset>
  );
}

const MAXES: [string, string][] = [['bench', 'Жим лёжа'], ['squat', 'Присед'], ['deadlift', 'Становая тяга']];

function Lift({ label, value, onChange, kg = true }: { label: string; value: Pair; onChange: (v: Pair) => void; kg?: boolean }) {
  return (
    <div className="lift">
      <span>{label}</span>
      {kg && <NumberField label={`${label}: вес, кг`} placeholder="кг" value={value.w ?? null} onClear={() => onChange({ ...value, w: null })} onChange={(w) => onChange({ ...value, w: w || null })} />}
      <NumberField label={`${label}: повторы`} placeholder="раз" value={value.r ?? null} onClear={() => onChange({ ...value, r: null })} onChange={(r) => onChange({ ...value, r: Math.round(r) || null })} />
    </div>
  );
}

/** Сначала максимум в трёх главных движениях, ниже рабочие веса в остальных. */
export function KnownLifts({ f, a, set }: { f: Field; a: Answers; set: Set }) {
  const known = (a.known ?? {}) as Record<string, Pair>;
  const put = (id: string, v: Pair) => set({ known: { ...known, [id]: v } });
  const ids = new Set(f.lifts!.map((x) => x.id));
  const top = MAXES.filter(([id]) => ids.has(id));
  const rest = f.lifts!.filter((x) => !MAXES.some(([id]) => id === x.id));
  return (
    <>
      {top.length > 0 && (
        <section className="col">
          <h2>Максимум на один раз</h2>
          {top.map(([id, t]) => <Lift key={id} label={t} value={{ r: 1, ...known[id] }} onChange={(v) => put(id, v)} />)}
          <p className="note">Не знаешь максимум? Впиши любой недавний подход и поменяй число повторов. Проверять максимум специально не нужно.</p>
        </section>
      )}
      {rest.length > 0 && (
        <section className="col">
          <h2>Рабочие подходы</h2>
          {rest.map((x) => <Lift key={x.id} label={x.name} value={known[x.id] ?? {}} onChange={(v) => put(x.id, v)} />)}
        </section>
      )}
    </>
  );
}
export function knownProblem(a: Answers): string {
  const known = Object.entries((a.known ?? {}) as Record<string, Pair>);
  const list = known.map(([, x]) => x);
  // У максимума повторы уже стоят: без веса строка просто пустая.
  if (known.some(([id, x]) => (MAXES.some(([m]) => m === id) ? x.w && x.r === null : !x.w !== !x.r))) return 'Заполни и вес, и повторы.';
  return list.some((x) => (x.r ?? 1) > 30 || (x.w ?? 1) > 500 || (x.w ?? 0) * (1 + (x.r ?? 1) / 30) > 600) ? 'Проверь числа: до 500 кг и до 30 повторов.' : '';
}

/** Цели в упражнениях: до трёх. */
export function Targets({ lifts, a, set }: { lifts: { id: string; name: string; reps: boolean }[]; a: Answers; set: Set }) {
  const t = (a.targets ?? {}) as Record<string, Pair>;
  return <>{lifts.map((x) => <Lift key={x.id} label={x.name} kg={!x.reps} value={t[x.id] ?? {}} onChange={(v) => set({ targets: { ...t, [x.id]: v } })} />)}</>;
}
export const targetsProblem = (a: Answers) => goalLifts.problem((a.targets ?? {}) as Record<string, Pair>);
