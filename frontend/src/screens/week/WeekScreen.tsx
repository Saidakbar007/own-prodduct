import { useI18n } from "../../i18n";
import { Placeholder } from "../../components/Placeholder";

export function WeekScreen() {
  const { t } = useI18n();
  return <Placeholder title={t("nav.week")} />;
}
