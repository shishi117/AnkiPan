import type { Direction, StudySettings } from "../types";
import { Button } from "./Button";
import { Segmented } from "./Segmented";

type Props = {
  value: StudySettings;
  onChange: (v: StudySettings) => void;
  totalCount: number;
  starredCount: number;
  onStart?: () => void;
  disabled?: boolean;
};

const directions = [
  ["front", "表 → 裏"],
  ["back", "裏 → 表"],
  ["random", "ランダム"],
] as const;
const seconds = [3, 5, 10, 15, 30];

/** モード選択と開始ボタン */
export function StudySettingsPanel({
  value,
  onChange,
  totalCount,
  starredCount,
  onStart,
  disabled,
}: Props) {
  const set = (p: Partial<StudySettings>) => onChange({ ...value, ...p });
  const count = value.starredOnly ? starredCount : totalCount;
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
            onChange={(v) => set({ timeLimit: v === "on" ? 10 : null })}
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
            ["all", `すべて（${totalCount}）`],
            ["star", `⭐のみ（${starredCount}）`],
          ]}
          value={value.starredOnly ? "star" : "all"}
          onChange={(v) => set({ starredOnly: v === "star" })}
        />
        {value.starredOnly && starredCount === 0 && (
          <p className="settings__note">⭐を付けたカードがまだありません。</p>
        )}
      </fieldset>
      <Button type="submit" size="lg" disabled={disabled || count === 0}>
        {count} 枚ではじめる
      </Button>
    </form>
  );
}
