import type { Deck } from "../types";
import { Button } from "./Button";
import { DeckCard, DeckCardSkeleton } from "./DeckCard";
import { StatusView } from "./StatusView";

type Props = {
  decks: Deck[];
  status?: "ready" | "loading" | "error";
  error?: string;
  onOpen?: (id: string) => void;
  onCreate?: () => void;
  onRetry?: () => void;
  disabled?: boolean;
};

/** 最初の画面: 複数の単語帳を並べて管理する */
export function DeckGrid({
  decks,
  status = "ready",
  error,
  onOpen,
  onCreate,
  onRetry,
  disabled,
}: Props) {
  if (status === "error")
    return (
      <StatusView
        kind="error"
        title="単語帳を読み込めませんでした"
        action={
          <Button variant="secondary" onClick={onRetry}>
            もう一度試す
          </Button>
        }
      >
        {error}
      </StatusView>
    );
  if (status === "ready" && decks.length === 0)
    return (
      <StatusView
        kind="empty"
        title="まだ単語帳がありません"
        action={
          <Button onClick={onCreate} disabled={disabled}>
            ＋ 新しい単語帳
          </Button>
        }
      >
        単語帳を作って、CSVファイルを読み込みましょう。
      </StatusView>
    );
  return (
    <ul className="deck-grid" aria-busy={status === "loading" || undefined}>
      {status === "loading"
        ? [1, 2, 3].map((i) => (
            <li key={i}>
              <DeckCardSkeleton />
            </li>
          ))
        : decks.map((d) => (
            <li key={d.id}>
              <DeckCard deck={d} onOpen={onOpen} disabled={disabled} />
            </li>
          ))}
      {status === "ready" && (
        <li>
          <button type="button" className="deck-new" onClick={onCreate} disabled={disabled}>
            <span aria-hidden>＋</span>新しい単語帳
          </button>
        </li>
      )}
    </ul>
  );
}
