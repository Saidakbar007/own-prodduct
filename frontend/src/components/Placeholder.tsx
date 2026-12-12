import { useI18n } from "../i18n";
import "./Placeholder.css";

// Временная заглушка экрана, который ещё не подключён к /api/v1 (Этапы
// 4-5 BUILD.md). Честно показывает "скоро", а не имитирует данные.
export function Placeholder({ title }: { title: string }) {
  const { t } = useI18n();
  return (
    <div className="placeholder">
      <h1>{title}</h1>
      <p className="placeholder__badge">{t("common.soon")}</p>
      <p>{t("screen.placeholder_body")}</p>
    </div>
  );
}
