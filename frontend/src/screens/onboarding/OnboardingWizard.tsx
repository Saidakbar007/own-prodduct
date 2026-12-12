import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as ob from "../../api/onboarding";
import { useI18n } from "../../i18n";
import { ApiError } from "../../api/client";
import { StepShell } from "./StepShell";
import "./OnboardingWizard.css";

// Шаги онбординга 1:1 из docs/mockups/figma.html (o1-o12), но каждый шаг
// ведёт себя так же, как app/routers/onboarding.py (черновик в cookie-
// сессии) — следующий шаг решает ответ API (поле `next`/`redirect`), а не
// фиксированный список здесь. Только кнопки (newlife-product §1).

function OptionButtons<T extends { label: string }>({
  options,
  isSelected,
  onPick,
  disabled,
}: {
  options: T[];
  isSelected: (o: T) => boolean;
  onPick: (o: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="ob__options">
      {options.map((o, i) => (
        <button
          key={i}
          className={"ob__option" + (isSelected(o) ? " ob__option--on" : "")}
          onClick={() => onPick(o)}
          disabled={disabled}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function OnboardingWizard() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState("philosophy");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guard = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError(e instanceof ApiError ? t("common.error") : String(e));
      return null;
    } finally {
      setBusy(false);
    }
  }, [t]);

  return (
    <div className="ob__wizard">
      {error && (
        <div className="ob" style={{ paddingBottom: 0 }}>
          <p className="ob__error">{error}</p>
        </div>
      )}
      <StepRouter step={step} setStep={setStep} lang={locale} busy={busy} guard={guard} navigate={navigate} />
    </div>
  );
}

interface StepProps {
  step: string;
  setStep: (s: string) => void;
  lang: string;
  busy: boolean;
  guard: <T>(fn: () => Promise<T>) => Promise<T | null>;
  navigate: ReturnType<typeof useNavigate>;
}

function StepRouter({ step, setStep, lang, busy, guard, navigate }: StepProps) {
  switch (step) {
    case "philosophy":
      return <Philosophy setStep={setStep} lang={lang} guard={guard} />;
    case "spheres":
      return <SpheresStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "sphere-level":
      return <SphereLevelStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "goal":
      return <GoalStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "health":
      return <HealthStep setStep={setStep} guard={guard} busy={busy} />;
    case "baseline":
      return <BaselineStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "schedule":
      return <ScheduleStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "mode":
      return <ModeStep setStep={setStep} guard={guard} busy={busy} />;
    case "commitments":
      return <CommitmentsStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "daily-minutes":
      return <DailyMinutesStep setStep={setStep} guard={guard} busy={busy} />;
    case "chronotype":
      return <ChronotypeStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "constraints":
      return <ConstraintsStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "woop":
      return <WoopStep setStep={setStep} lang={lang} guard={guard} busy={busy} />;
    case "potential":
      return <PotentialStep setStep={setStep} lang={lang} guard={guard} />;
    case "trailer":
      return <TrailerStep setStep={setStep} lang={lang} guard={guard} navigate={navigate} />;
    case "register":
      return <RegisterStep busy={busy} navigate={navigate} />;
    default:
      return <p>{step}</p>;
  }
}

// ---------------------------------------------------------------- philosophy

function Philosophy({ setStep, lang, guard }: Pick<StepProps, "setStep" | "lang" | "guard">) {
  return (
    <StepShell title="NewLife" why="Знакомство кнопками, без обязательных текстовых полей.">
      <div className="ob__footer">
        <button
          className="ob__primary"
          onClick={async () => {
            const r = await guard(() => ob.getPhilosophy(lang));
            setStep(r?.redirect ?? "spheres");
          }}
        >
          Начать
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------- spheres

function SpheresStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getSpheres>> | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    guard(() => ob.getSpheres(lang)).then((r) => {
      if (r) {
        setData(r);
        setSelected(r.selected);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!data) return null;
  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= data.max) return prev;
      return [...prev, id];
    });
  };

  return (
    <StepShell title="Какие сферы хочешь менять в первую очередь?" why={`Выбери от ${data.min} до ${data.max}`}>
      <div className="ob__chip-row">
        {data.spheres.map((s) => (
          <button
            key={s.id}
            className={"ob__chip" + (selected.includes(s.id) ? " ob__chip--on" : "")}
            style={selected.includes(s.id) ? { borderColor: s.color, color: s.color } : undefined}
            onClick={() => toggle(s.id)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postSpheres(selected));
            if (r) setStep(r.next);
          }}
        >
          Далее
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------- sphere-level

function SphereLevelStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getSphereLevel>> | null>(null);

  const load = useCallback(() => {
    guard(() => ob.getSphereLevel(lang)).then((r) => {
      if (!r) return;
      if (r.done) setStep(r.next);
      else setData(r);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(load, [load]);

  if (!data || data.done) return null;
  return (
    <StepShell title={`${data.sphere.name}`} why={data.prompt} progress={undefined}>
      <OptionButtons
        options={data.options}
        isSelected={() => false}
        disabled={busy}
        onPick={async (o) => {
          const r = await guard(() => ob.postSphereLevel(o.index));
          if (r) load();
        }}
      />
      <p className="ob__why">
        {data.step} / {data.total}
      </p>
    </StepShell>
  );
}

// ---------------------------------------------------------------------- goal

function GoalStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [tiles, setTiles] = useState<ob.GoalTile[] | null>(null);

  useEffect(() => {
    guard(() => ob.getGoals(lang)).then((r) => r && setTiles(r.tiles));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!tiles) return null;
  return (
    <StepShell title="Выбери цель" why="Можно пропустить и выбрать позже">
      <div className="ob__options">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            className="ob__option"
            disabled={busy}
            onClick={async () => {
              const r = await guard(() => ob.postGoal(tile.id));
              if (r) setStep(r.next);
            }}
          >
            {tile.title}
          </button>
        ))}
      </div>
      <div className="ob__footer">
        <button
          className="ob__secondary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postGoalSkip());
            if (r) setStep(r.next);
          }}
        >
          Пропустить
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------------- health

const BLOCK_MESSAGES: Record<string, string> = {
  age_limit: "NewLife — для совершеннолетних (18+). Эта цель пока недоступна.",
  bmi: "По введённым цифрам эта цель сейчас небезопасна. Выбери другую сферу или цель.",
  eating_signal: "Это не оценка и не диагноз — просто предложим другую цель, без фокуса на похудение.",
  pregnancy: "Эта цель недоступна при беременности — так безопаснее. Выбери другую.",
};

function HealthStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("70");
  const [birthYear, setBirthYear] = useState(String(new Date().getFullYear() - 20));
  const [blocked, setBlocked] = useState<string | null>(null);

  useEffect(() => {
    guard(() => ob.getHealth()).then((r) => {
      if (r?.redirect) setStep(r.redirect);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (blocked) {
    return (
      <StepShell title="Пока нельзя продолжить">
        <p className="ob__why">{BLOCK_MESSAGES[blocked] ?? blocked}</p>
        <div className="ob__footer">
          <button className="ob__primary" onClick={() => setStep("goal")}>
            Выбрать другую цель
          </button>
        </div>
      </StepShell>
    );
  }

  return (
    <StepShell title="Пара цифр для безопасного плана">
      <div className="ob__field">
        <label>Рост, см</label>
        <input inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Вес, кг</label>
        <input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Год рождения</label>
        <input inputMode="numeric" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() =>
              ob.postHealth({ height_cm: Number(height), weight_kg: Number(weight), birth_year: Number(birthYear) }),
            );
            if (!r) return;
            if (r.blocked) setBlocked(r.blocked);
            else if (r.next) setStep(r.next);
          }}
        >
          Далее
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------ baseline

function BaselineStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [template, setTemplate] = useState<ob.TemplateOut | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    guard(() => ob.getBaseline(lang)).then((r) => {
      if (!r) return;
      if (r.redirect) setStep(r.redirect);
      else if (r.template) {
        setTemplate(r.template);
        setValue(String(r.template.target_default));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!template) return null;
  return (
    <StepShell title={template.title} why={template.baseline_prompt}>
      {error && <p className="ob__error">{error}</p>}
      <div className="ob__field">
        <input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postBaseline(Number(value)));
            if (!r) return;
            if (r.error) setError(r.error);
            else if (r.next) setStep(r.next);
          }}
        >
          Далее
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------ schedule

function ScheduleStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [template, setTemplate] = useState<ob.TemplateOut | null>(null);

  useEffect(() => {
    guard(() => ob.getSchedule(lang)).then((r) => {
      if (!r) return;
      if (r.redirect) setStep(r.redirect);
      else if (r.template) setTemplate(r.template);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!template) return null;
  return (
    <StepShell title="На сколько дней план?" why={`${template.days_per_week} раз(а) в неделю по ${template.minutes_per_day[0]}-${template.minutes_per_day[1]} мин`}>
      <div className="ob__options">
        {template.lengths.map((len) => (
          <button
            key={len}
            className="ob__option"
            disabled={busy}
            onClick={async () => {
              const r = await guard(() => ob.postSchedule(len));
              if (r) setStep(r.next);
            }}
          >
            {len} дней
          </button>
        ))}
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------------- mode

function ModeStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getMode>> | null>(null);
  const [wake, setWake] = useState("");
  const [sleep, setSleep] = useState("");

  useEffect(() => {
    guard(() => ob.getMode()).then((r) => {
      if (!r) return;
      setData(r);
      setWake(r.wake_selected);
      setSleep(r.sleep_selected);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) return null;
  return (
    <StepShell title="Когда встаёшь и ложишься?">
      <div className="ob__field">
        <label>Подъём</label>
        <select value={wake} onChange={(e) => setWake(e.target.value)}>
          {data.wake_options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div className="ob__field">
        <label>Отбой</label>
        <select value={sleep} onChange={(e) => setSleep(e.target.value)}>
          {data.sleep_options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postMode(wake, sleep));
            if (r) setStep(r.next);
          }}
        >
          Далее
        </button>
      </div>
    </StepShell>
  );
}

// ---------------------------------------------------------------- commitments

function CommitmentsStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getCommitments>> | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("study");
  const [days, setDays] = useState<number[]>([]);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");

  const load = useCallback(() => {
    guard(() => ob.getCommitments(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(load, [load]);

  if (!data) return null;
  const weekdayLabels = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  return (
    <StepShell title="Обязательные дела" why="Учёба, работа, дорога — вокруг них строим расписание">
      {data.commitments.map((c, i) => (
        <div className="ob__card" key={i}>
          <strong>{c.title}</strong>
          <p className="ob__why" style={{ margin: "4px 0" }}>
            {c.start_time}–{c.end_time}
          </p>
          <button
            className="ob__secondary"
            onClick={async () => {
              const r = await guard(() => ob.postCommitmentRemove(i));
              if (r) setData({ ...data, commitments: r.commitments });
            }}
          >
            Удалить
          </button>
        </div>
      ))}

      <div className="ob__field">
        <label>Название</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Категория</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="ob__chip-row">
        {weekdayLabels.map((label, i) => {
          const d = i + 1;
          const on = days.includes(d);
          return (
            <button
              key={d}
              className={"ob__chip" + (on ? " ob__chip--on" : "")}
              onClick={() => setDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="ob__field">
        <label>С</label>
        <input value={start} onChange={(e) => setStart(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>До</label>
        <input value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <div className="ob__footer">
        <button
          className="ob__secondary"
          disabled={!title.trim() || days.length === 0}
          onClick={async () => {
            await guard(() => ob.postCommitmentAdd({ title, category, weekdays: days, start_time: start, end_time: end }));
            setTitle("");
            setDays([]);
            load();
          }}
        >
          Добавить
        </button>
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postCommitmentsDone(0));
            if (r) setStep(r.next);
          }}
        >
          Готово
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------- daily-minutes

function DailyMinutesStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const [options, setOptions] = useState<number[] | null>(null);

  useEffect(() => {
    guard(() => ob.getDailyMinutes()).then((r) => r && setOptions(r.options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!options) return null;
  return (
    <StepShell title="Сколько минут в день готов уделять?">
      <div className="ob__option-grid">
        {options.map((m) => (
          <button
            key={m}
            className="ob__option"
            disabled={busy}
            onClick={async () => {
              const r = await guard(() => ob.postDailyMinutes(m));
              if (r) setStep(r.next);
            }}
          >
            {m} мин
          </button>
        ))}
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------- chronotype

function ChronotypeStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [options, setOptions] = useState<ob.OptionLabel[] | null>(null);

  useEffect(() => {
    guard(() => ob.getChronotype(lang)).then((r) => r && setOptions(r.options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!options) return null;
  return (
    <StepShell title="Когда у тебя больше сил?">
      <OptionButtons
        options={options}
        isSelected={() => false}
        disabled={busy}
        onPick={async (o) => {
          const r = await guard(() => ob.postChronotype(o.id!));
          if (r) setStep(r.next);
        }}
      />
    </StepShell>
  );
}

// ----------------------------------------------------------------- constraints

function ConstraintsStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [options, setOptions] = useState<ob.OptionLabel[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    guard(() => ob.getConstraints(lang)).then((r) => {
      if (r) {
        setOptions(r.options);
        setSelected(r.selected);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!options) return null;
  const toggle = (id: string) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <StepShell title="Есть ограничения?" why="Можно не отмечать ничего">
      <div className="ob__chip-row">
        {options.map((o) => (
          <button key={o.id} className={"ob__chip" + (selected.includes(o.id!) ? " ob__chip--on" : "")} onClick={() => toggle(o.id!)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy}
          onClick={async () => {
            const r = await guard(() => ob.postConstraints(selected));
            if (r) setStep(r.next);
          }}
        >
          Далее
        </button>
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------------- woop

function WoopStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getWoop>> | null>(null);

  const load = useCallback(() => {
    guard(() => ob.getWoop(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(load, [load]);

  if (!data) return null;

  if (!data.obstacle) {
    return (
      <StepShell title="Что чаще всего мешало раньше?">
        <OptionButtons
          options={data.obstacle_options}
          isSelected={() => false}
          disabled={busy}
          onPick={async (o) => {
            const r = await guard(() => ob.postWoopObstacle(o.id!));
            if (r) load();
          }}
        />
      </StepShell>
    );
  }

  return (
    <StepShell title="Если это случится — что сделаем?">
      <OptionButtons
        options={data.plan_options}
        isSelected={() => false}
        disabled={busy}
        onPick={async (o) => {
          const r = await guard(() => ob.postWoop(o.id!));
          if (r) setStep(r.next);
        }}
      />
    </StepShell>
  );
}

// ------------------------------------------------------------------ potential

function PotentialStep({ setStep, lang, guard }: Pick<StepProps, "setStep" | "lang" | "guard">) {
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getPotential>> | null>(null);

  useEffect(() => {
    guard(() => ob.getPotential(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!data) return null;
  return (
    <StepShell title="Реально достижимо" why="Честные цифры, не обещания">
      {data.cards.length === 0 && <p className="ob__why">Для выбранного пока нет расчёта — это нормально.</p>}
      {data.cards.map((c, i) => (
        <div className="ob__card" key={i}>
          <strong>{c.title}</strong>
          {c.day_30 && <p className="ob__why">30 дней: {c.day_30}</p>}
          {c.day_60 && <p className="ob__why">60 дней: {c.day_60}</p>}
          {c.day_90 && <p className="ob__why">90 дней: {c.day_90}</p>}
        </div>
      ))}
      <div className="ob__footer">
        <button className="ob__primary" onClick={() => setStep(data.next)}>
          Продолжить
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------------- trailer

function TrailerStep({
  setStep,
  lang,
  guard,
  navigate,
}: Pick<StepProps, "setStep" | "lang" | "guard" | "navigate">) {
  const [data, setData] = useState<ob.TrailerOut | null>(null);

  useEffect(() => {
    guard(() => ob.getTrailer(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!data) return null;
  return (
    <StepShell title="Вот с чего начинаем">
      {data.sphere_levels.map((s) => (
        <div className="ob__card" key={s.id}>
          {s.name} · уровень {s.level}
        </div>
      ))}
      {data.has_goal && (
        <div className="ob__card">
          <strong>{data.template?.title}</strong>
          <p className="ob__why">
            {data.length_days} дней · прогноз {data.forecast} · команда: {data.team_count} человек
          </p>
        </div>
      )}
      <div className="ob__footer">
        {data.logged_in ? (
          <button
            className="ob__primary"
            disabled={!data.can_start}
            onClick={async () => {
              const r = await guard(() => ob.postStart());
              if (r) navigate("/today");
            }}
          >
            Начать сезон
          </button>
        ) : (
          <button className="ob__primary" onClick={() => setStep("register")}>
            Создать аккаунт
          </button>
        )}
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------- register

function RegisterStep({ busy, navigate }: Pick<StepProps, "busy" | "navigate">) {
  const [name, setName] = useState("");
  const [birthYear, setBirthYear] = useState(String(new Date().getFullYear() - 20));
  const [email, setEmail] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <StepShell title="Создать аккаунт">
      {error && <p className="ob__error">{error}</p>}
      <div className="ob__field">
        <label>Имя</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Год рождения</label>
        <input inputMode="numeric" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Логин</label>
        <input value={login} onChange={(e) => setLogin(e.target.value)} />
      </div>
      <div className="ob__field">
        <label>Пароль</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="ob__footer">
        <button
          className="ob__primary"
          disabled={busy || !name.trim() || !email.trim() || !login.trim() || password.length < 6}
          onClick={async () => {
            try {
              await ob.postRegister({ name, birth_year: Number(birthYear), email, login, password });
              navigate("/today");
            } catch (e) {
              setError(e instanceof ApiError && e.status === 409 ? "Такой логин или email уже занят" : "Не получилось создать аккаунт");
            }
          }}
        >
          Готово
        </button>
      </div>
    </StepShell>
  );
}
