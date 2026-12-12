import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addBadHabit, getBadHabitCatalog, type BadHabitCatalogItem } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./AddHabitScreen.css";
import "../onboarding/OnboardingWizard.css";

// replace: каталог вредных привычек + триггеры + замена
// (app/routers/habits.py::add_bad_habit_submit через api_v1/habits.py).
// Триггер и базовая частота — кнопками/числом, без обязательного текста.
export function AddBadHabitScreen() {
  const navigate = useNavigate();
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
        ← Назад
      </button>
      <h1>Заменить привычку</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && !picked && (
          <>
            <p className="addhab-screen__eyebrow">Что хочешь сократить</p>
            {data.catalog.map((item) => (
              <button key={item.id} className="addhab-screen__item" onClick={() => setPicked(item)}>
                <span>{item.title}</span>
              </button>
            ))}
            <div className="addhab-screen__custom">
              <input placeholder="Своя привычка" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} />
              <button disabled={!customTitle.trim()} onClick={() => setPicked({ id: "", title: customTitle, unit: "times", triggers: [], replacement_id: null })}>
                Дальше
              </button>
            </div>
          </>
        )}

        {data && picked && (
          <>
            <p className="addhab-screen__eyebrow">{picked.title} — что обычно запускает?</p>
            <div className="ob__chip-row">
              {data.triggers
                .filter((t) => picked.triggers.length === 0 || picked.triggers.includes(t.id))
                .map((t) => (
                  <button
                    key={t.id}
                    className={"ob__chip" + (triggers.includes(t.id) ? " ob__chip--on" : "")}
                    onClick={() => toggleTrigger(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
            </div>
            <p className="addhab-screen__eyebrow">Сейчас примерно в день</p>
            <div className="addhab-screen__custom">
              <input inputMode="decimal" value={baseline} onChange={(e) => setBaseline(e.target.value)} />
              <button onClick={submit}>Готово</button>
            </div>
          </>
        )}
      </ScreenState>
    </div>
  );
}
