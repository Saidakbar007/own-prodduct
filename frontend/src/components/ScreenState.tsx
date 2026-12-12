import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import type { ScreenStatus } from "../hooks/useScreenState";
import "./ScreenState.css";

interface Props {
  status: ScreenStatus;
  onRetry?: () => void;
  emptyBody?: ReactNode;
  children: ReactNode;
}

export function ScreenState({ status, onRetry, emptyBody, children }: Props) {
  const { t } = useI18n();

  if (status === "loading") {
    return (
      <div className="screen-state" role="status" aria-live="polite">
        <div className="screen-state__spinner" aria-hidden="true" />
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="screen-state" role="alert">
        <p>{t("common.error")}</p>
        {onRetry && (
          <button className="screen-state__retry" onClick={onRetry}>
            {t("common.error_retry")}
          </button>
        )}
      </div>
    );
  }

  if (status === "no-access") {
    return (
      <div className="screen-state" role="alert">
        <p>{t("common.no_access")}</p>
      </div>
    );
  }

  if (status === "empty") {
    return <div className="screen-state">{emptyBody ?? <p>{t("common.empty")}</p>}</div>;
  }

  return <>{children}</>;
}
