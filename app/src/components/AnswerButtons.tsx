import { Button } from "./Button";

type Props = {
  onAnswer?: (known: boolean) => void;
  /** 答えを見るまでは押せない */
  disabled?: boolean;
  saving?: boolean;
};

/** めくった後に、分かったかどうかを自己申告する */
export function AnswerButtons({ onAnswer, disabled, saving }: Props) {
  return (
    <div className="answer">
      <Button
        variant="bad"
        size="lg"
        disabled={disabled || saving}
        onClick={() => onAnswer?.(false)}
      >
        分からなかった
      </Button>
      <Button
        variant="good"
        size="lg"
        disabled={disabled || saving}
        onClick={() => onAnswer?.(true)}
      >
        分かった
      </Button>
    </div>
  );
}
