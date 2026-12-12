import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getCardsHub, type DeckTile } from "../../api/cards";
import { useScreenState } from "../../hooks/useScreenState";
import { ScreenState } from "../../components/ScreenState";
import { useI18n } from "../../i18n";
import "./CardsScreen.css";

// Хаб "Карточки" (F5, интервальное повторение) — список наборов с долгом
// просроченных карточек. Выбор набора открывает /cards/:deckId (один
// вопрос на экран, как в figma.html id=cards).
export function CardsScreen() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const load = useCallback(() => getCardsHub(), []);
  const { status, data, reload } = useScreenState<{ decks: DeckTile[] }>(load, (d) => d.decks.length === 0);

  return (
    <div className="cards-screen">
      <button className="cards-screen__back" onClick={() => navigate(-1)}>
        ← {t("common.back")}
      </button>
      <h1>{t("cards.title")}</h1>
      <ScreenState status={status} onRetry={reload}>
        {data && (
          <div className="cards-screen__list">
            {data.decks.map((deck) => (
              <button key={deck.id} className="cards-screen__deck" onClick={() => navigate(`/cards/${deck.id}`)}>
                <span>{deck.title}</span>
                {deck.debt > 0 && <span className="cards-screen__debt">{deck.debt}</span>}
              </button>
            ))}
          </div>
        )}
      </ScreenState>
    </div>
  );
}
