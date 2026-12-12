import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addHabit, getHabitCatalog, type HabitCatalogItem } from "../../api/habits";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./AddHabitScreen.css";

// Быстрый словарь имён сфер для заголовков групп — то же, что сервер
// отдаёт через sphere.<id>.name, но каталог привычек сам имён не несёт
// (только id), а плодить ещё один запрос только ради подписи не стали.
const SPHERE_NAMES_RU: Record<string, string> = {
  body: "Тело",
  mind: "Разум",
  character: "Характер",
  social: "Общение",
  career: "Карьера и навыки",
  finance: "Финансы",
  relationships: "Отношения",
  knowledge: "Знания",
  values: "Ценности и дух",
  lifestyle: "Образ жизни",
  energy: "Энергия и стресс",
};

// addhab: каталог полезных привычек по сферам + своя (app/routers/habits.py
// ::add_habit_submit через api_v1/habits.py). Только кнопки — своя привычка
// вводится текстом по желанию, не обязательна (newlife-product §1).
export function AddHabitScreen() {
  const navigate = useNavigate();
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
        ← Назад
      </button>
      <h1>Добавить привычку</h1>
      <ScreenState status={status} onRetry={reload}>
        {data &&
          Object.entries(data.by_sphere)
            .filter(([, items]) => items.length > 0)
            .map(([sphereId, items]) => (
              <div key={sphereId} className="addhab-screen__group">
                <p className="addhab-screen__eyebrow">{SPHERE_NAMES_RU[sphereId] ?? sphereId}</p>
                {items.map((item) => (
                  <button key={item.id} className="addhab-screen__item" onClick={() => pick(item)}>
                    <span>{item.title}</span>
                    <span className="addhab-screen__meta">{item.duration_min} мин</span>
                  </button>
                ))}
              </div>
            ))}
      </ScreenState>
      <div className="addhab-screen__custom">
        <input placeholder="Своя привычка" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} />
        <button
          disabled={!customTitle.trim()}
          onClick={async () => {
            await addHabit({ custom_title: customTitle });
            navigate("/habits");
          }}
        >
          Добавить
        </button>
      </div>
    </div>
  );
}
