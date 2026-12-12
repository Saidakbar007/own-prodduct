import { useNavigate } from "react-router-dom";
import { useI18n } from "../../i18n";
import "../../components/Placeholder.css";

// weeksum (ARCHITECTURE.md §3): нет агрегирующего эндпоинта на бэкенде
// (app/services/weekly_reflection.py — это 5 вопросов рефлексии, другая
// механика, не агрегат "дела/тренировки/вес/шаги/сон за 7 дней"). Честное
// "скоро", без выдуманных цифр — решение зафиксировано в DECISIONS.md.
export function WeekSummaryScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  return (
    <div className="placeholder">
      <button
        style={{ marginBottom: 16, minHeight: 44, padding: "0 12px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--text)" }}
        onClick={() => navigate(-1)}
      >
        ← {t("common.back")}
      </button>
      <h1>{t("week.summary_link")}</h1>
      <p className="placeholder__badge">{t("common.soon")}</p>
      <p>{t("screen.placeholder_body")}</p>
    </div>
  );
}
