import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addBadHabit, getBadHabitCatalog, type BadHabitCatalogItem } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./AddHabitScreen.css";
import "../onboarding/OnboardingWizard.css";

// replace: каталог вредных привычек + триггеры + замена
// (app/routers/habits.py::add_bad_habit_submit через api_v1/habits.py).
// Триггер и базовая частота — кнопками/числом, без обязательного текста.
export function AddBadHabitScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getBadHabitCatalog(), []);
  const { status, data, reload } = useScreenState(load);
  const [picked, setPicked] = useState<BadHabitCatalogItem | null>(null);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [baseline, setBaseline] = useState("1");
  const [customTitle, setCustomTitle] = useState("");

  const toggleTrigger = (id: string) =>
    setTriggers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const submit = async () => {
    await addBadHabit({
      catalog_id: picked?.id,
      custom_title: picked ? undefined : customTitle,
      triggers,
      baseline_per_day: Number(baseline) || 1,
    });
    navigate("/habits");
  };

  return (
    <div className="addhab-screen">
      <button className="addhab-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("habits_bad_add.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && !picked && (
          <>
            <p className="addhab-screen__eyebrow">{t("habits_bad_add.pick_prompt")}</p>
            {data.catalog.map((item) => (
              <button key={item.id} className="addhab-screen__item" onClick={() => setPicked(item)}>
                <span>{item.title}</span>
              </button>
            ))}
            <div className="addhab-screen__custom">
              <input placeholder={t("habits_add.custom_placeholder")} value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} />
              <button disabled={!customTitle.trim()} onClick={() => setPicked({ id: "", title: customTitle, unit: "times", triggers: [], replacement_id: null })}>
                {t("common.next")}
              </button>
            </div>
          </>
        )}

        {data && picked && (
          <>
            <p className="addhab-screen__eyebrow">{t("habits_bad_add.trigger_prompt", { title: picked.title })}</p>
            <div className="ob__chip-row">
              {data.triggers
                .filter((tr) => picked.triggers.length === 0 || picked.triggers.includes(tr.id))
                .map((tr) => (
                  <button
                    key={tr.id}
                    className={"ob__chip" + (triggers.includes(tr.id) ? " ob__chip--on" : "")}
                    onClick={() => toggleTrigger(tr.id)}
                  >
                    {tr.label}
                  </button>
                ))}
            </div>
            <p className="addhab-screen__eyebrow">{t("habits_bad_add.baseline_prompt")}</p>
            <div className="addhab-screen__custom">
              <input inputMode="decimal" value={baseline} onChange={(e) => setBaseline(e.target.value)} />
              <button onClick={submit}>{t("common.ready")}</button>
            </div>
          </>
        )}
      </ScreenState>
    </div>
  );
}
