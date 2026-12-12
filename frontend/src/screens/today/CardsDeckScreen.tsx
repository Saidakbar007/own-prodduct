import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCardsSession, postCardReview, type CardSession } from "../../api/cards";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./CardsDeckScreen.css";

export function CardsDeckScreen() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getCardsSession(deckId!), [deckId]);
  const { status, data, reload } = useScreenState<CardSession>(load, (d) => !d.card_id);
  const [revealed, setRevealed] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  return (
    <div className="cards-deck-screen">
      <button className="cards-deck-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="cards-deck-screen__empty">{t("cards.empty")}</p>}
      >
        {data && data.card_id && (
          <>
            <p className="cards-deck-screen__eyebrow">{t("cards.deck_debt", { title: data.deck_title, debt: data.debt })}</p>
            <div className="cards-deck-screen__card">
              <p className="cards-deck-screen__front">{data.front_text}</p>
              {revealed && <p className="cards-deck-screen__back-text">{data.back_text}</p>}
            </div>

            {!revealed ? (
              <button className="cards-deck-screen__primary" onClick={() => setRevealed(true)}>
                {t("cards.show_answer")}
              </button>
            ) : lastCorrect === null ? (
              <div className="cards-deck-screen__row">
                <button
                  className="cards-deck-screen__secondary"
                  onClick={async () => {
                    await postCardReview(deckId!, data.card_id!, false);
                    setLastCorrect(false);
                  }}
                >
                  {t("cards.i_did_not_know")}
                </button>
                <button
                  className="cards-deck-screen__primary"
                  onClick={async () => {
                    await postCardReview(deckId!, data.card_id!, true);
                    setLastCorrect(true);
                  }}
                >
                  {t("cards.i_knew")}
                </button>
              </div>
            ) : (
              <button
                className="cards-deck-screen__primary"
                onClick={() => {
                  setRevealed(false);
                  setLastCorrect(null);
                  reload();
                }}
              >
                {t("common.next")}
              </button>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
