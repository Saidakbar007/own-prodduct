import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addCommitment, addTask, getWeek, type WeekOut } from "../../api/week";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./WeekScreen.css";

const WEEKDAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const KIND_LABEL: Record<string, string> = {
  fixed: "Обязательное",
  goal_action: "Цель",
  habit: "Привычка",
  task: "Задача",
  sleep: "Сон",
  buffer: "Свободно",
};

export function WeekScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const load = useCallback(() => getWeek(), []);
  const { status, data, reload } = useScreenState<WeekOut>(load);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [showQuad, setShowQuad] = useState(false);
  const [showCommitment, setShowCommitment] = useState(false);

  const todayIndex = data?.days.findIndex((d) => d.is_today) ?? 0;
  const day = activeDay ?? (todayIndex >= 0 ? todayIndex : 0);

  return (
    <ScreenState status={status} onRetry={reload}>
      {data && (
        <div className="week-screen">
          <div className="week-screen__head">
            <h1>{t("nav.week")}</h1>
            <button className="week-screen__summary-link" onClick={() => navigate("/weeksum")}>
              Серия недели
            </button>
          </div>

          <div className="week-screen__days">
            {data.days.map((d, i) => (
              <button
                key={d.date}
                className={"week-screen__day" + (i === day ? " week-screen__day--on" : "") + (d.is_today ? " week-screen__day--today" : "")}
                onClick={() => setActiveDay(i)}
              >
                {WEEKDAY_LABELS[i]}
              </button>
            ))}
          </div>

          <div className="week-screen__blocks">
            {data.days[day]?.blocks.map((b) => (
              <div className="week-screen__block" key={b.id}>
                <span className="week-screen__time">
                  {b.start_time}–{b.end_time}
                </span>
                <span className="week-screen__title">{b.title || KIND_LABEL[b.kind] || b.kind}</span>
                <span className="week-screen__kind">{KIND_LABEL[b.kind] ?? b.kind}</span>
              </div>
            ))}
            {data.days[day]?.blocks.length === 0 && <p className="week-screen__empty">На этот день пусто</p>}
          </div>

          <div className="week-screen__actions">
            <button className="week-screen__add" onClick={() => setShowQuad((v) => !v)}>
              + Задача (срочно/важно)
            </button>
            <button className="week-screen__add" onClick={() => setShowCommitment((v) => !v)}>
              + Обязательное дело
            </button>
          </div>

          {showQuad && (
            <QuadForm
              dayDate={data.days[day]?.date}
              onDone={() => {
                setShowQuad(false);
                reload();
              }}
            />
          )}
          {showCommitment && (
            <CommitmentForm
              categories={data.categories}
              onDone={() => {
                setShowCommitment(false);
                reload();
              }}
            />
          )}
        </div>
      )}
    </ScreenState>
  );
}

function QuadForm({ dayDate, onDone }: { dayDate?: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [urgent, setUrgent] = useState<boolean | null>(null);
  const [important, setImportant] = useState<boolean | null>(null);

  const quadrant =
    urgent === null || important === null
      ? null
      : urgent && important
        ? "Сделать сейчас"
        : important
          ? "Запланировать"
          : urgent
            ? "Делегировать"
            : "Можно не делать";

  return (
    <div className="week-screen__form">
      <input placeholder="Что сделать" value={title} onChange={(e) => setTitle(e.target.value)} />
      <p className="week-screen__eyebrow">Срочно?</p>
      <div className="week-screen__toggle">
        <button className={urgent === true ? "on" : ""} onClick={() => setUrgent(true)}>
          Да
        </button>
        <button className={urgent === false ? "on" : ""} onClick={() => setUrgent(false)}>
          Нет
        </button>
      </div>
      <p className="week-screen__eyebrow">Важно?</p>
      <div className="week-screen__toggle">
        <button className={important === true ? "on" : ""} onClick={() => setImportant(true)}>
          Да
        </button>
        <button className={important === false ? "on" : ""} onClick={() => setImportant(false)}>
          Нет
        </button>
      </div>
      {quadrant && <p className="week-screen__quadrant">{quadrant}</p>}
      <button
        className="week-screen__submit"
        disabled={!title.trim() || urgent === null || important === null || !dayDate}
        onClick={async () => {
          await addTask({ title, task_date: dayDate!, urgent: urgent!, important: important! });
          onDone();
        }}
      >
        Добавить
      </button>
    </div>
  );
}

function CommitmentForm({ categories, onDone }: { categories: string[]; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "other");
  const [days, setDays] = useState<number[]>([]);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");

  return (
    <div className="week-screen__form">
      <input placeholder="Название" value={title} onChange={(e) => setTitle(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <div className="week-screen__weekdays">
        {WEEKDAY_LABELS.map((label, i) => {
          const d = i + 1;
          const on = days.includes(d);
          return (
            <button
              key={d}
              className={on ? "on" : ""}
              onClick={() => setDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="week-screen__times">
        <input value={start} onChange={(e) => setStart(e.target.value)} />
        <input value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <button
        className="week-screen__submit"
        disabled={!title.trim() || days.length === 0}
        onClick={async () => {
          await addCommitment({ title, category, weekdays: days, start_time: start, end_time: end });
          onDone();
        }}
      >
        Добавить
      </button>
    </div>
  );
}
