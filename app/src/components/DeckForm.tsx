import { useId, useState } from "react";
import { Button } from "./Button";
import { type DeckPanName, deckPans, PanIcon } from "./PanIcon";

type Props = {
  initialName?: string;
  initialIcon?: DeckPanName;
  onSubmit?: (v: { name: string; icon: DeckPanName }) => void;
  onCancel?: () => void;
  saving?: boolean;
  /** 保存失敗などの外部エラー */
  error?: string;
};

/** 単語帳の名前とパンのアイコンを決める */
export function DeckForm({
  initialName = "",
  initialIcon = "shokupan",
  onSubmit,
  onCancel,
  saving,
  error,
}: Props) {
  const [name, setName] = useState(initialName);
  const [icon, setIcon] = useState(initialIcon);
  const [touched, setTouched] = useState(false);
  const id = useId();
  const invalid = name.trim() === "";
  const message = (touched && invalid && "名前を入力してください") || error;
  return (
    <form
      className="deck-form"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (!invalid) onSubmit?.({ name: name.trim(), icon });
      }}
    >
      <label htmlFor={id} className="field__label">
        単語帳の名前
      </label>
      <input
        id={id}
        className="field"
        value={name}
        maxLength={50}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched(true)}
        aria-invalid={!!message || undefined}
        aria-describedby={message ? `${id}-err` : undefined}
        disabled={saving}
        placeholder="例：英単語 ターゲット1900"
      />
      {message && (
        <p id={`${id}-err`} className="field__error" role="alert">
          {message}
        </p>
      )}
      <fieldset className="pan-picker" disabled={saving}>
        <legend className="field__label">アイコン</legend>
        {(Object.keys(deckPans) as DeckPanName[]).map((p) => (
          <label key={p} title={deckPans[p]}>
            <input
              type="radio"
              name={`${id}-icon`}
              checked={icon === p}
              onChange={() => setIcon(p)}
            />
            <PanIcon name={p} size={56} />
          </label>
        ))}
      </fieldset>
      <div className="dialog__actions">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          キャンセル
        </Button>
        <Button type="submit" loading={saving}>
          保存
        </Button>
      </div>
    </form>
  );
}
