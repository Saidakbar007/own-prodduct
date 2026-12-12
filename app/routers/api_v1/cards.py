"""GET/POST /api/v1/cards* (flashcards, Этап 5 BUILD.md) — та же логика, что
app/routers/flashcards.py, JSON вместо шаблона."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session

from app.database import get_session
from app.models import User
from app.newlife.flashcard_decks import load_decks
from app.routers.api_v1.deps import get_api_user
from app.services.flashcards import debt_count, next_card, record_review
from app.services.usertime import today_for

router = APIRouter()


@router.get("/cards")
def api_cards_hub(user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    decks = [
        {"id": deck_id, "title": deck.title.text(user.language), "debt": debt_count(db, user.id, deck_id, today)}
        for deck_id, deck in load_decks().items()
    ]
    return {"decks": decks}


@router.get("/cards/{deck_id}")
def api_cards_session(deck_id: str, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    today = today_for(user)
    deck = load_decks().get(deck_id)
    if not deck:
        return {"card": None}
    card = next_card(db, user.id, deck_id, today)
    return {
        "deck_title": deck.title.text(user.language),
        "card_id": card.id if card else None,
        "front_text": card.front_text(user.language) if card else None,
        "back_text": card.back.text(user.language) if card else None,
        "debt": debt_count(db, user.id, deck_id, today),
    }


class CardReviewIn(BaseModel):
    card_id: str
    correct: bool


@router.post("/cards/{deck_id}/review")
def api_cards_review(deck_id: str, body: CardReviewIn, user: User = Depends(get_api_user), db: Session = Depends(get_session)):
    record_review(db, user.id, deck_id, body.card_id, body.correct, today_for(user))
    return {"ok": True}
