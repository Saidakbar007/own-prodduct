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

const WEEKDAY_KEYS = ["week.mon", "week.tue", "week.wed", "week.thu", "week.fri", "week.sat", "week.sun"];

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
  const { t } = useI18n();
  return (
    <StepShell title="NewLife" why={t("onboarding.philosophy_why")}>
      <div className="ob__footer">
        <button
          className="ob__primary"
          onClick={async () => {
            const r = await guard(() => ob.getPhilosophy(lang));
            setStep(r?.redirect ?? "spheres");
          }}
        >
          {t("onboarding.start")}
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------- spheres

function SpheresStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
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
    <StepShell title={t("onboarding.spheres_title")} why={t("onboarding.spheres_why", { min: data.min, max: data.max })}>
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
          {t("onboarding.next")}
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
  const { t } = useI18n();
  const [tiles, setTiles] = useState<ob.GoalTile[] | null>(null);

  useEffect(() => {
    guard(() => ob.getGoals(lang)).then((r) => r && setTiles(r.tiles));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!tiles) return null;
  return (
    <StepShell title={t("onboarding.goal_title")} why={t("onboarding.goal_why")}>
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
          {t("onboarding.skip")}
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------------- health

function HealthStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const { t } = useI18n();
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
      <StepShell title={t("onboarding.blocked_title")}>
        <p className="ob__why">{t(`onboarding.block_${blocked}`)}</p>
        <div className="ob__footer">
          <button className="ob__primary" onClick={() => setStep("goal")}>
            {t("onboarding.pick_another_goal")}
          </button>
        </div>
      </StepShell>
    );
  }

  return (
    <StepShell title={t("onboarding.health_title")}>
      <div className="ob__field">
        <label htmlFor="ob-height">{t("onboarding.height_label")}</label>
        <input id="ob-height" inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-weight">{t("onboarding.weight_label")}</label>
        <input id="ob-weight" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-birth-year">{t("onboarding.birth_year_label")}</label>
        <input id="ob-birth-year" inputMode="numeric" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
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
          {t("onboarding.next")}
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------ baseline

function BaselineStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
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
          {t("onboarding.next")}
        </button>
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------ schedule

function ScheduleStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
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
    <StepShell
      title={t("onboarding.schedule_title")}
      why={t("onboarding.schedule_why", {
        days: template.days_per_week,
        min: template.minutes_per_day[0],
        max: template.minutes_per_day[1],
      })}
    >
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
            {t("onboarding.days_count", { n: len })}
          </button>
        ))}
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------------- mode

function ModeStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const { t } = useI18n();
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
    <StepShell title={t("onboarding.mode_title")}>
      <div className="ob__field">
        <label htmlFor="ob-wake">{t("onboarding.wake_label")}</label>
        <select id="ob-wake" value={wake} onChange={(e) => setWake(e.target.value)}>
          {data.wake_options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div className="ob__field">
        <label htmlFor="ob-sleep">{t("onboarding.sleep_label")}</label>
        <select id="ob-sleep" value={sleep} onChange={(e) => setSleep(e.target.value)}>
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
          {t("onboarding.next")}
        </button>
      </div>
    </StepShell>
  );
}

// ---------------------------------------------------------------- commitments

function CommitmentsStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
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

  return (
    <StepShell title={t("onboarding.commitments_title")} why={t("onboarding.commitments_why")}>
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
            {t("common.delete")}
          </button>
        </div>
      ))}

      <div className="ob__field">
        <label htmlFor="ob-commitment-title">{t("onboarding.title_label")}</label>
        <input id="ob-commitment-title" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-commitment-category">{t("onboarding.category_label")}</label>
        <select id="ob-commitment-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div className="ob__chip-row">
        {WEEKDAY_KEYS.map((key, i) => {
          const d = i + 1;
          const on = days.includes(d);
          return (
            <button
              key={d}
              className={"ob__chip" + (on ? " ob__chip--on" : "")}
              onClick={() => setDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
            >
              {t(key)}
            </button>
          );
        })}
      </div>
      <div className="ob__field">
        <label htmlFor="ob-commitment-start">{t("onboarding.from_label")}</label>
        <input id="ob-commitment-start" value={start} onChange={(e) => setStart(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-commitment-end">{t("onboarding.to_label")}</label>
        <input id="ob-commitment-end" value={end} onChange={(e) => setEnd(e.target.value)} />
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
          {t("common.add")}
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
          {t("common.ready")}
        </button>
      </div>
    </StepShell>
  );
}

// -------------------------------------------------------------- daily-minutes

function DailyMinutesStep({ setStep, guard, busy }: Pick<StepProps, "setStep" | "guard" | "busy">) {
  const { t } = useI18n();
  const [options, setOptions] = useState<number[] | null>(null);

  useEffect(() => {
    guard(() => ob.getDailyMinutes()).then((r) => r && setOptions(r.options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!options) return null;
  return (
    <StepShell title={t("onboarding.daily_minutes_title")}>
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
            {t("common.minutes", { n: m })}
          </button>
        ))}
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------- chronotype

function ChronotypeStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
  const [options, setOptions] = useState<ob.OptionLabel[] | null>(null);

  useEffect(() => {
    guard(() => ob.getChronotype(lang)).then((r) => r && setOptions(r.options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!options) return null;
  return (
    <StepShell title={t("onboarding.chronotype_title")}>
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
  const { t } = useI18n();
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
    <StepShell title={t("onboarding.constraints_title")} why={t("onboarding.constraints_why")}>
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
          {t("onboarding.next")}
        </button>
      </div>
    </StepShell>
  );
}

// ----------------------------------------------------------------------- woop

function WoopStep({ setStep, lang, guard, busy }: Pick<StepProps, "setStep" | "lang" | "guard" | "busy">) {
  const { t } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getWoop>> | null>(null);

  const load = useCallback(() => {
    guard(() => ob.getWoop(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(load, [load]);

  if (!data) return null;

  if (!data.obstacle) {
    return (
      <StepShell title={t("onboarding.woop_obstacle_title")}>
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
    <StepShell title={t("onboarding.woop_plan_title")}>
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
  const { t } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof ob.getPotential>> | null>(null);

  useEffect(() => {
    guard(() => ob.getPotential(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!data) return null;
  return (
    <StepShell title={t("onboarding.potential_title")} why={t("onboarding.potential_why")}>
      {data.cards.length === 0 && <p className="ob__why">{t("onboarding.potential_empty")}</p>}
      {data.cards.map((c, i) => (
        <div className="ob__card" key={i}>
          <strong>{c.title}</strong>
          {c.day_30 && <p className="ob__why">{t("onboarding.day_30", { v: c.day_30 })}</p>}
          {c.day_60 && <p className="ob__why">{t("onboarding.day_60", { v: c.day_60 })}</p>}
          {c.day_90 && <p className="ob__why">{t("onboarding.day_90", { v: c.day_90 })}</p>}
        </div>
      ))}
      <div className="ob__footer">
        <button className="ob__primary" onClick={() => setStep(data.next)}>
          {t("common.continue")}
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
  const { t } = useI18n();
  const [data, setData] = useState<ob.TrailerOut | null>(null);

  useEffect(() => {
    guard(() => ob.getTrailer(lang)).then((r) => r && setData(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  if (!data) return null;
  return (
    <StepShell title={t("onboarding.trailer_title")}>
      {data.sphere_levels.map((s) => (
        <div className="ob__card" key={s.id}>
          {t("onboarding.trailer_sphere_level", { name: s.name, level: s.level })}
        </div>
      ))}
      {data.has_goal && (
        <div className="ob__card">
          <strong>{data.template?.title}</strong>
          <p className="ob__why">
            {t("onboarding.trailer_goal_summary", { days: data.length_days, forecast: data.forecast, team: data.team_count })}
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
            {t("onboarding.start_season")}
          </button>
        ) : (
          <button className="ob__primary" onClick={() => setStep("register")}>
            {t("onboarding.create_account")}
          </button>
        )}
      </div>
    </StepShell>
  );
}

// ------------------------------------------------------------------- register

function RegisterStep({ busy, navigate }: Pick<StepProps, "busy" | "navigate">) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [birthYear, setBirthYear] = useState(String(new Date().getFullYear() - 20));
  const [email, setEmail] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <StepShell title={t("onboarding.create_account")}>
      {error && <p className="ob__error">{error}</p>}
      <div className="ob__field">
        <label htmlFor="ob-reg-name">{t("onboarding.name_label")}</label>
        <input id="ob-reg-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-reg-birth-year">{t("onboarding.birth_year_label")}</label>
        <input id="ob-reg-birth-year" inputMode="numeric" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-reg-email">{t("onboarding.email_label")}</label>
        <input id="ob-reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-reg-login">{t("onboarding.login_label")}</label>
        <input id="ob-reg-login" value={login} onChange={(e) => setLogin(e.target.value)} />
      </div>
      <div className="ob__field">
        <label htmlFor="ob-reg-password">{t("onboarding.password_label")}</label>
        <input id="ob-reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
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
              setError(e instanceof ApiError && e.status === 409 ? t("onboarding.register_conflict") : t("onboarding.register_failed"));
            }
          }}
        >
          {t("common.ready")}
        </button>
      </div>
    </StepShell>
  );
}
