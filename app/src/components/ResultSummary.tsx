import { AccuracyMeter } from "./AccuracyMeter";
import { Button } from "./Button";
import { PanIcon } from "./PanIcon";

type Props = {
  known: number;
  total: number;
  onRetry?: () => void;
  onBack?: () => void;
  saving?: boolean;
};

/** 1回分の学習が終わったときの結果 */
export function ResultSummary({ known, total, onRetry, onBack, saving }: Props) {
  const ratio = total ? known / total : 0;
  return (
    <section className="result" aria-labelledby="result-title">
      <PanIcon
        name={ratio >= 0.8 ? "toast" : ratio >= 0.5 ? "shokupan" : "koge"}
        size={140}
        decorative
      />
      <h1 id="result-title">おつかれさまでした！</h1>
      <p className="result__score">
        <strong>{known}</strong> / {total} 枚 分かった
      </p>
      <AccuracyMeter value={total ? ratio : null} />
      <div className="dialog__actions">
        <Button variant="secondary" onClick={onBack} disabled={saving}>
          単語帳に戻る
        </Button>
        <Button onClick={onRetry} disabled={saving}>
          もう一度
        </Button>
      </div>
      {saving && (
        <p className="result__saving" role="status">
          正答率を保存中…
        </p>
      )}
    </section>
  );
}
