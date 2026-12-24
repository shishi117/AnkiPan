import type { Deck } from "../types";
import { AccuracyMeter } from "./AccuracyMeter";
import { PanIcon } from "./PanIcon";

type Props = {
  deck: Deck;
  onOpen?: (id: string) => void;
  disabled?: boolean;
};

/** 単語帳一覧の1枚。正答率は回答済みカードの合計から出す */
export function DeckCard({ deck, onOpen, disabled }: Props) {
  const attempts = deck.cards.reduce((s, c) => s + c.attempts, 0);
  const correct = deck.cards.reduce((s, c) => s + c.correct, 0);
  const starred = deck.cards.filter((c) => c.starred).length;
  return (
    <button
      type="button"
      className="deck-card"
      disabled={disabled}
      onClick={() => onOpen?.(deck.id)}
    >
      <PanIcon name={deck.icon} size={72} decorative />
      <span className="deck-card__name">{deck.name}</span>
      <span className="deck-card__meta">
        {deck.cards.length} 枚 ・ ⭐ {starred}
      </span>
      <AccuracyMeter value={attempts ? correct / attempts : null} compact />
    </button>
  );
}

export function DeckCardSkeleton() {
  return (
    <div className="deck-card deck-card--skeleton" aria-hidden>
      <span className="skeleton skeleton--circle" />
      <span className="skeleton" />
      <span className="skeleton skeleton--short" />
    </div>
  );
}
