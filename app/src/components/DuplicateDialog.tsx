import { useEffect, useRef, useState } from "react";
import type { Duplicate, DuplicateChoice } from "../types";
import { Button } from "./Button";
import { Segmented } from "./Segmented";

type Props = {
  open: boolean;
  duplicates: Duplicate[];
  onConfirm?: (choices: DuplicateChoice[]) => void;
  onCancel?: () => void;
  saving?: boolean;
};

const options: [DuplicateChoice, string][] = [
  ["existing", "登録済みを残す"],
  ["incoming", "新しい方にする"],
  ["both", "両方残す"],
];

/** CSV 読み込み時、同じ表面の語句が登録済みならどちらを残すか選ぶ */
export function DuplicateDialog({ open, duplicates, onConfirm, onCancel, saving }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [choices, setChoices] = useState<DuplicateChoice[]>([]);

  useEffect(() => {
    setChoices(duplicates.map(() => "existing"));
  }, [duplicates]);

  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal(); // モーダル表示でフォーカスを閉じ込め、Esc で閉じられる
    if (!open && d?.open) d.close();
  }, [open]);

  const setAll = (c: DuplicateChoice) => setChoices(duplicates.map(() => c));

  return (
    <dialog
      ref={ref}
      className="dialog"
      tabIndex={saving ? 0 : undefined} // 保存中で全ボタンが無効でも、キーボードでスクロールできるようにする
      aria-labelledby="dup-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel?.();
      }}
    >
      <h2 id="dup-title" className="dialog__title">
        同じ語句が {duplicates.length} 件 登録済みです
      </h2>
      <p className="dialog__lead">残す方を選んでください。</p>
      <div className="dup-bulk">
        <span>まとめて：</span>
        {options.map(([c, label]) => (
          <Button key={c} variant="ghost" onClick={() => setAll(c)} disabled={saving}>
            {label}
          </Button>
        ))}
      </div>
      <ul className="dup-list">
        {duplicates.map((d, i) => (
          <li key={d.front} className="dup-row">
            <fieldset disabled={saving}>
              <legend className="dup-row__front">{d.front}</legend>
              <div className="dup-row__compare">
                <span>
                  <small>登録済み</small>
                  {d.existingBack}
                </span>
                <span>
                  <small>新しい方</small>
                  {d.incomingBack}
                </span>
              </div>
              <Segmented
                name={`dup-${i}`}
                options={options}
                value={choices[i] ?? "existing"}
                onChange={(c) => setChoices(choices.map((x, j) => (j === i ? c : x)))}
              />
            </fieldset>
          </li>
        ))}
      </ul>
      <div className="dialog__actions">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          読み込みをやめる
        </Button>
        <Button onClick={() => onConfirm?.(choices)} loading={saving}>
          この内容で登録
        </Button>
      </div>
    </dialog>
  );
}
