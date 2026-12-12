import { api } from "./client";

export interface DeckTile {
  id: string;
  title: string;
  debt: number;
}

export function getCardsHub() {
  return api.get<{ decks: DeckTile[] }>("/cards");
}

export interface CardSession {
  deck_title: string;
  card_id: string | null;
  front_text: string | null;
  back_text: string | null;
  debt: number;
}

export function getCardsSession(deckId: string) {
  return api.get<CardSession>(`/cards/${deckId}`);
}

export function postCardReview(deckId: string, cardId: string, correct: boolean) {
  return api.post<{ ok: boolean }>(`/cards/${deckId}/review`, { card_id: cardId, correct });
}
