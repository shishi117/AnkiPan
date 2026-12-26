import { useState } from "react";
import { CardTable } from "./components/CardTable";
import { CsvDropZone } from "./components/CsvDropZone";
import { DuplicateDialog } from "./components/DuplicateDialog";
import { StudySettingsPanel } from "./components/StudySettingsPanel";
import { applyImport, decodeCsv, type ImportPlan, parseCsv, planImport, toRows } from "./lib";
import type { Card, Deck, Duplicate, DuplicateChoice, StudySettings } from "./types";

const MAX_BYTES = 5 * 1024 * 1024;
const none: Duplicate[] = []; // 毎回新しい [] を渡すと、ダイアログの選択がリセットされ続ける

type Props = {
  deck: Deck;
  onSettingsChange: (s: StudySettings) => void;
  onCardsChange: (fn: (cards: Card[]) => Card[]) => void;
  onStart: () => void;
};

/** 単語帳の詳細: CSV 登録・モード選択・開始・カード一覧 */
export function DeckScreen({ deck, onSettingsChange, onCardsChange, onStart }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState<{ plan: ImportPlan; skipped: number } | null>(null);
  const [starredOnly, setStarredOnly] = useState(false);
  const [query, setQuery] = useState("");

  const finish = (plan: ImportPlan, skipped: number, choices: DuplicateChoice[]) => {
    onCardsChange((cards) => applyImport(cards, plan, choices, () => crypto.randomUUID()));
    setPending(null);
    const count = (c: DuplicateChoice) => choices.filter((x) => x === c).length;
    setNotice(
      [
        [plan.fresh.length + count("both"), "枚 追加"],
        [count("incoming"), "枚 更新"],
        [plan.tagged.length, "枚 タグを追加"],
        [plan.same + count("existing") - plan.tagged.length, "枚 登録済みのため読み飛ばし"],
        [skipped, "行 空欄のため読み飛ばし"],
      ]
        .filter(([n]) => n)
        .map(([n, s]) => `${n}${s}`)
        .join(" ／ ") || "変更はありませんでした",
    );
  };

  const onFile = async (file: File) => {
    setError(undefined);
    setNotice(undefined);
    if (!/\.csv$/i.test(file.name)) return setError("CSVファイル（.csv）を選んでください。");
    if (file.size > MAX_BYTES) return setError("ファイルが大きすぎます（5MBまで）。");
    setLoading(true);
    try {
      const { rows, skipped } = toRows(parseCsv(decodeCsv(await file.arrayBuffer())));
      if (!rows.length)
        return setError(
          "読み込める行がありませんでした。1列目に表面、2列目に裏面を書いてください。",
        );
      const plan = planImport(deck.cards, rows);
      if (plan.duplicates.length) setPending({ plan, skipped });
      else finish(plan, skipped, []);
    } catch {
      setError("ファイルを読み込めませんでした。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen screen--detail">
      <div className="stack">
        <StudySettingsPanel
          value={deck.settings}
          onChange={onSettingsChange}
          cards={deck.cards}
          onStart={onStart}
        />
        <CsvDropZone onFile={onFile} loading={loading} error={error} />
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
      </div>
      <CardTable
        cards={deck.cards}
        starredOnly={starredOnly}
        onStarredOnlyChange={setStarredOnly}
        query={query}
        onQueryChange={setQuery}
        onToggleStar={(id) =>
          onCardsChange((cards) =>
            cards.map((c) => (c.id === id ? { ...c, starred: !c.starred } : c)),
          )
        }
      />
      <DuplicateDialog
        open={!!pending}
        duplicates={pending?.plan.duplicates ?? none}
        onConfirm={(choices) => pending && finish(pending.plan, pending.skipped, choices)}
        onCancel={() => setPending(null)}
      />
    </main>
  );
}
