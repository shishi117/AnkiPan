import { Button } from "./Button";

type Props = {
  onAnswer?: (known: boolean) => void;
  /** 答えを見るまでは押せない */
  disabled?: boolean;
  saving?: boolean;
  /** 制限時間切れ。自己採点の代わりに「次へ」だけを出し、押すと「分からなかった」として回答する */
  timedOut?: boolean;
};

/** めくった後に、分かったかどうかを自己申告する */
export function AnswerButtons({ onAnswer, disabled, saving, timedOut }: Props) {
  if (timedOut)
    return (
      <div className="answer">
        <p className="answer__timeout" role="status">
          時間切れ（分からなかった扱い）
        </p>
        <Button size="lg" disabled={saving} onClick={() => onAnswer?.(false)}>
          次へ
        </Button>
      </div>
    );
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
