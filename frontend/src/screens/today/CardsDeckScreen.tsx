import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCardsSession, postCardReview, type CardSession } from "../../api/cards";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import "./CardsDeckScreen.css";

export function CardsDeckScreen() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const load = useCallback(() => getCardsSession(deckId!), [deckId]);
  const { status, data, reload } = useScreenState<CardSession>(load, (d) => !d.card_id);
  const [revealed, setRevealed] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  return (
    <div className="cards-deck-screen">
      <button className="cards-deck-screen__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <ScreenState
        status={status}
        onRetry={reload}
        emptyBody={<p className="cards-deck-screen__empty">На сегодня карточек нет.</p>}
      >
        {data && data.card_id && (
          <>
            <p className="cards-deck-screen__eyebrow">
              {data.deck_title} · долг {data.debt}
            </p>
            <div className="cards-deck-screen__card">
              <p className="cards-deck-screen__front">{data.front_text}</p>
              {revealed && <p className="cards-deck-screen__back-text">{data.back_text}</p>}
            </div>

            {!revealed ? (
              <button className="cards-deck-screen__primary" onClick={() => setRevealed(true)}>
                Показать ответ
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
                  Не знал
                </button>
                <button
                  className="cards-deck-screen__primary"
                  onClick={async () => {
                    await postCardReview(deckId!, data.card_id!, true);
                    setLastCorrect(true);
                  }}
                >
                  Знал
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
                Дальше
              </button>
            )}
          </>
        )}
      </ScreenState>
    </div>
  );
}
