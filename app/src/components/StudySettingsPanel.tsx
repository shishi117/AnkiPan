import { candidates, tagsOf } from "../lib";
import type { Card, Direction, PickMode, StudySettings, TagMatch } from "../types";
import { Button } from "./Button";
import { Segmented } from "./Segmented";

type Props = {
  value: StudySettings;
  onChange: (v: StudySettings) => void;
  /** 単語帳のカード（各条件に合う枚数を数えるのに使う） */
  cards: Card[];
  onStart?: () => void;
  disabled?: boolean;
};

const directions = [
  ["front", "表 → 裏"],
  ["back", "裏 → 表"],
  ["random", "ランダム"],
] as const;
const seconds = [3, 5, 10, 15, 30];
const counts = [
  ["5", "5枚"],
  ["10", "10枚"],
  ["20", "20枚"],
  ["all", "すべて"],
] as const;
const picks: [PickMode, string][] = [
  ["random", "ランダム"],
  ["weak", "正答率が低い順"],
  ["unanswered", "未回答のみ"],
  ["once", "1回だけ回答したもの"],
];
const pickNotes: Record<PickMode, string> = {
  random: "条件に合うカードからランダムに選びます。",
  weak: "正答率の低い順に選びます（100%・未回答は除く。同じ正答率はランダム）。",
  unanswered: "まだ回答していないカードからランダムに選びます。",
  once: "1回だけ回答したカードからランダムに選びます。",
};

/** モード選択と開始ボタン */
export function StudySettingsPanel({ value, onChange, cards, onStart, disabled }: Props) {
  const set = (p: Partial<StudySettings>) => onChange({ ...value, ...p });
  const starredCount = cards.filter((c) => c.starred).length;
  const allTags = tagsOf(cards);
  // 単語帳から消えたタグは選択から外して扱う
  const selected = value.tags.filter((t) => allTags.includes(t));
  const toggleTag = (t: string, on: boolean) =>
    set({ tags: on ? [...selected, t] : selected.filter((x) => x !== t) });
  const available = candidates(cards, value).length;
  const count = Math.min(available, value.count ?? available);
  return (
    <form
      className="settings"
      onSubmit={(e) => {
        e.preventDefault();
        onStart?.();
      }}
    >
      <fieldset disabled={disabled}>
        <legend>出題方向</legend>
        <Segmented<Direction>
          name="direction"
          options={directions}
          value={value.direction}
          onChange={(direction) => set({ direction })}
        />
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>制限時間</legend>
        <div className="settings__row">
          <Segmented
            name="timer"
            options={[
              ["off", "なし"],
              ["on", "あり"],
            ]}
            value={value.timeLimit === null ? "off" : "on"}
            onChange={(v) => set({ timeLimit: v === "on" ? 15 : null })}
          />
          {value.timeLimit !== null && (
            <label className="select">
              <span className="visually-hidden">めくるまでの秒数</span>
              <select
                value={value.timeLimit}
                onChange={(e) => set({ timeLimit: Number(e.target.value) })}
              >
                {seconds.map((s) => (
                  <option key={s} value={s}>
                    {s} 秒
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>出題するカード</legend>
        <Segmented
          name="scope"
          options={[
            ["all", `すべて（${cards.length}）`],
            ["star", `⭐のみ（${starredCount}）`],
          ]}
          value={value.starredOnly ? "star" : "all"}
          onChange={(v) => set({ starredOnly: v === "star" })}
        />
        {value.starredOnly && starredCount === 0 && (
          <p className="settings__note">⭐を付けたカードがまだありません。</p>
        )}
      </fieldset>
      {allTags.length > 0 && (
        <fieldset disabled={disabled}>
          <legend>タグ</legend>
          <div className="chips">
            {allTags.map((t) => (
              <label key={t} className="chip">
                <input
                  type="checkbox"
                  checked={selected.includes(t)}
                  onChange={(e) => toggleTag(t, e.target.checked)}
                />
                <span>
                  {t}（{cards.filter((c) => c.tags.includes(t)).length}）
                </span>
              </label>
            ))}
          </div>
          {selected.length >= 2 && (
            <Segmented<TagMatch>
              name="tag-match"
              options={[
                ["any", "どれかが付いたカード"],
                ["all", "すべて付いたカード"],
              ]}
              value={value.tagMatch}
              onChange={(tagMatch) => set({ tagMatch })}
            />
          )}
          <p className="settings__note" data-hint>
            {selected.length
              ? `選んだタグ（${selected.length}）で絞り込みます。`
              : "選ばなければ、タグに関係なく出題します。"}
            {selected.length > 0 && (
              <button type="button" className="link-button" onClick={() => set({ tags: [] })}>
                選択を解除
              </button>
            )}
          </p>
        </fieldset>
      )}
      <fieldset disabled={disabled}>
        <legend>枚数</legend>
        <div className="settings__row">
          <Segmented
            name="count"
            options={counts}
            value={value.count === null ? "all" : String(value.count)}
            onChange={(v) => set({ count: v === "all" ? null : Number(v) })}
          />
          <label className="select">
            <span className="visually-hidden">枚数の絞り方</span>
            <select value={value.pick} onChange={(e) => set({ pick: e.target.value as PickMode })}>
              {picks.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}（{candidates(cards, { ...value, pick: v }).length}）
                </option>
              ))}
            </select>
          </label>
        </div>
        {available === 0 && cards.length > 0 ? (
          <p className="settings__note">この条件に合うカードがありません。</p>
        ) : (
          <p className="settings__note" data-hint>
            {pickNotes[value.pick]}
          </p>
        )}
      </fieldset>
      <Button type="submit" size="lg" disabled={disabled || count === 0}>
        {count} 枚ではじめる
      </Button>
    </form>
  );
}
