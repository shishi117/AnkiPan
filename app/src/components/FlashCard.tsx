import { StarToggle } from "./StarToggle";

type Props = {
  question: string;
  answer: string;
  /** 問題として見せている面（裏→表モードでは「裏」） */
  questionSide: "表" | "裏";
  flipped: boolean;
  onFlip?: () => void;
  starred: boolean;
  onToggleStar?: () => void;
  disabled?: boolean;
};

/** 食パンの形をした単語カード。クリック / Enter / Space でめくる */
export function FlashCard({
  question,
  answer,
  questionSide,
  flipped,
  onFlip,
  starred,
  onToggleStar,
  disabled,
}: Props) {
  const answerSide = questionSide === "表" ? "裏" : "表";
  return (
    <div className="flash">
      <button
        type="button"
        className="flash__card"
        data-flipped={flipped || undefined}
        onClick={onFlip}
        disabled={disabled}
      >
        <span className="flash__face flash__face--front" aria-hidden={flipped}>
          <small>{questionSide}</small>
          <span className="flash__text">{question}</span>
          <span className="flash__hint">タップでめくる</span>
        </span>
        <span className="flash__face flash__face--back" aria-hidden={!flipped}>
          <small>{answerSide}</small>
          <span className="flash__text">{answer}</span>
          <span className="flash__sub">{question}</span>
        </span>
      </button>
      <div className="flash__star">
        <StarToggle
          starred={starred}
          onToggle={onToggleStar}
          disabled={disabled}
          label={`「${question}」にスター`}
        />
      </div>
      <p className="visually-hidden" aria-live="polite">
        {flipped ? `答え：${answer}` : ""}
      </p>
    </div>
  );
}
