import { useEffect, useState } from "react";
import type { Duplicate, DuplicateChoice } from "../types";
import { Button } from "./Button";
import { Modal } from "./Modal";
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
  const [choices, setChoices] = useState<DuplicateChoice[]>([]);

  useEffect(() => {
    setChoices(duplicates.map(() => "existing"));
  }, [duplicates]);

  const setAll = (c: DuplicateChoice) => setChoices(duplicates.map(() => c));

  return (
    <Modal
      open={open}
      title={`同じ語句が ${duplicates.length} 件 登録済みです`}
      onClose={onCancel}
      tabIndex={saving ? 0 : undefined} // 保存中で全ボタンが無効でも、キーボードでスクロールできるようにする
    >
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
          <li key={`${i}-${d.front}`} className="dup-row">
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
    </Modal>
  );
}
