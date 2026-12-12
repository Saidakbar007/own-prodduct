import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addHabit, getHabitCatalog, type HabitCatalogItem } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./AddHabitScreen.css";

// addhab: каталог полезных привычек по сферам + своя (app/routers/habits.py
// ::add_habit_submit через api_v1/habits.py). Только кнопки — своя привычка
// вводится текстом по желанию, не обязательна (newlife-product §1). Имена
// сфер — через t("sphere.<id>"), тот же список 11 сфер, что и везде в
// новом фронтенде (не переиспользуем сервер лишним запросом ради подписи).
export function AddHabitScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getHabitCatalog(), []);
  const { status, data, reload } = useScreenState(load);
  const [customTitle, setCustomTitle] = useState("");

  const pick = async (item: HabitCatalogItem) => {
    await addHabit({ catalog_id: item.id });
    navigate("/habits");
  };

  return (
    <div className="addhab-screen">
      <button className="addhab-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("habits_add.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data &&
          Object.entries(data.by_sphere)
            .filter(([, items]) => items.length > 0)
            .map(([sphereId, items]) => (
              <div key={sphereId} className="addhab-screen__group">
                <p className="addhab-screen__eyebrow">{t(`sphere.${sphereId}`)}</p>
                {items.map((item) => (
                  <button key={item.id} className="addhab-screen__item" onClick={() => pick(item)}>
                    <span>{item.title}</span>
                    <span className="addhab-screen__meta">{t("common.minutes", { n: item.duration_min })}</span>
                  </button>
                ))}
              </div>
            ))}
      </ScreenState>
      <div className="addhab-screen__custom">
        <input placeholder={t("habits_add.custom_placeholder")} value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} />
        <button
          disabled={!customTitle.trim()}
          onClick={async () => {
            await addHabit({ custom_title: customTitle });
            navigate("/habits");
          }}
        >
          {t("common.add")}
        </button>
      </div>
    </div>
  );
}
