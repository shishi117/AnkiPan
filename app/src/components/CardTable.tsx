import { accuracyOf, type Card } from "../types";
import { AccuracyMeter } from "./AccuracyMeter";
import { Segmented } from "./Segmented";
import { StarToggle } from "./StarToggle";
import { StatusView } from "./StatusView";

type Props = {
  cards: Card[];
  starredOnly: boolean;
  onStarredOnlyChange: (v: boolean) => void;
  onToggleStar?: (id: string) => void;
  loading?: boolean;
  disabled?: boolean;
};

/** 単語帳の中身の一覧。⭐で絞り込んで見返せる */
export function CardTable({
  cards,
  starredOnly,
  onStarredOnlyChange,
  onToggleStar,
  loading,
  disabled,
}: Props) {
  const shown = starredOnly ? cards.filter((c) => c.starred) : cards;
  return (
    <section className="cards" aria-labelledby="cards-title">
      <div className="cards__head">
        <h2 id="cards-title">カード一覧</h2>
        <Segmented
          name="card-filter"
          options={[
            ["all", "すべて"],
            ["star", "⭐のみ"],
          ]}
          value={starredOnly ? "star" : "all"}
          onChange={(v) => onStarredOnlyChange(v === "star")}
          disabled={disabled || loading}
        />
      </div>
      {loading ? (
        <StatusView kind="loading" title="カードを読み込み中…" />
      ) : shown.length === 0 ? (
        <StatusView
          kind="empty"
          title={starredOnly ? "⭐のカードはありません" : "カードがありません"}
        >
          {starredOnly
            ? "学習中に⭐を付けると、ここに集まります。"
            : "CSVファイルを読み込みましょう。"}
        </StatusView>
      ) : (
        <table className="cards__table">
          <thead>
            <tr>
              <th scope="col">表面</th>
              <th scope="col">裏面</th>
              <th scope="col">正答率</th>
              <th scope="col">
                <span className="visually-hidden">スター</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td>{c.front}</td>
                <td>{c.back}</td>
                <td>
                  <AccuracyMeter value={accuracyOf(c)} compact />
                </td>
                <td>
                  <StarToggle
                    starred={c.starred}
                    onToggle={() => onToggleStar?.(c.id)}
                    disabled={disabled}
                    label={`「${c.front}」にスター`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
