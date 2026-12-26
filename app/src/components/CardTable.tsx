import { matchesQuery } from "../lib";
import { accuracyOf, type Card } from "../types";
import { AccuracyMeter } from "./AccuracyMeter";
import { Segmented } from "./Segmented";
import { StarToggle } from "./StarToggle";
import { StatusView } from "./StatusView";

type Props = {
  cards: Card[];
  starredOnly: boolean;
  onStarredOnlyChange: (v: boolean) => void;
  /** 検索キーワード（表面・裏面・タグから探す） */
  query: string;
  onQueryChange: (v: string) => void;
  onToggleStar?: (id: string) => void;
  loading?: boolean;
  disabled?: boolean;
};

/** 単語帳の中身の一覧。⭐・キーワードで絞り込んで見返せる。一覧は枠の中でスクロールする */
export function CardTable({
  cards,
  starredOnly,
  onStarredOnlyChange,
  query,
  onQueryChange,
  onToggleStar,
  loading,
  disabled,
}: Props) {
  const shown = cards.filter((c) => (!starredOnly || c.starred) && matchesQuery(c, query));
  const searching = query.trim() !== "";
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
        <input
          type="search"
          className="field cards__search"
          placeholder="表面・裏面・タグから検索"
          aria-label="カードを検索"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          disabled={disabled || loading}
        />
      </div>
      {!loading && cards.length > 0 && (
        <p className="cards__count" role="status">
          {shown.length === cards.length
            ? `${cards.length} 枚`
            : `${cards.length} 枚中 ${shown.length} 枚`}
        </p>
      )}
      {loading ? (
        <StatusView kind="loading" title="カードを読み込み中…" />
      ) : shown.length === 0 ? (
        <StatusView
          kind="empty"
          title={
            searching && cards.length
              ? `「${query.trim()}」に一致するカードはありません`
              : starredOnly
                ? "⭐のカードはありません"
                : "カードがありません"
          }
        >
          {searching && cards.length
            ? "別のキーワードで探してみましょう。"
            : starredOnly
              ? "学習中に⭐を付けると、ここに集まります。"
              : "CSVファイルを読み込みましょう。"}
        </StatusView>
      ) : (
        // 中の⭐ボタンへ Tab で移ると枠が自動でスクロールするので、キーボードでも全件たどれる
        <div className="cards__scroll">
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
                  <td>
                    {c.front}
                    {c.tags.length > 0 && (
                      <span className="cards__tags">
                        {c.tags.map((t) => (
                          <span key={t} className="tag">
                            {t}
                          </span>
                        ))}
                      </span>
                    )}
                  </td>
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
        </div>
      )}
    </section>
  );
}
