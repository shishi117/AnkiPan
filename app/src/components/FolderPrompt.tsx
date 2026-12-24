import { Button } from "./Button";
import { PanIcon } from "./PanIcon";

type Props = {
  /** first: 初回 / reconnect: 再起動後に許可し直す / unsupported: ブラウザ非対応 */
  mode: "first" | "reconnect" | "unsupported";
  onPick?: () => void;
  /** 再接続時に、前回とは別のフォルダを選ぶ */
  onPickOther?: () => void;
  loading?: boolean;
  error?: string;
};

/** データ保存フォルダの選択（File System Access API は起動のたびに許可が必要な場合がある） */
export function FolderPrompt({ mode, onPick, onPickOther, loading, error }: Props) {
  return (
    <section className="folder" aria-labelledby="folder-title">
      <PanIcon name="panya" size={140} decorative />
      <h1 id="folder-title">
        {mode === "reconnect" ? "保存フォルダに再接続" : "データの保存フォルダを選びましょう"}
      </h1>
      {mode === "unsupported" ? (
        <p>
          このブラウザはフォルダへの保存に対応していません。
          <br />
          Microsoft Edge または Google Chrome で開いてください。
        </p>
      ) : (
        <>
          <p>
            {mode === "reconnect"
              ? "前回のフォルダを使うには、もう一度アクセスを許可してください。"
              : "単語帳と正答率はこのフォルダに保存されます。"}
          </p>
          {mode === "first" && (
            <p className="folder__tip">
              おすすめ：エクスプローラーのアドレス欄に <code>%TEMP%</code>{" "}
              と入力して開き、「MemoryToast」フォルダを作って選択
            </p>
          )}
        </>
      )}
      <Button size="lg" onClick={onPick} loading={loading} disabled={mode === "unsupported"}>
        {mode === "reconnect" ? "アクセスを許可" : "フォルダを選ぶ"}
      </Button>
      {mode === "reconnect" && (
        <Button variant="ghost" onClick={onPickOther} disabled={loading}>
          別のフォルダを選ぶ
        </Button>
      )}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
