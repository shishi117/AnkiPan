import { type DragEvent, useId, useState } from "react";

type Props = {
  onFile?: (file: File) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
};

/** CSV をドラッグ&ドロップ、またはクリックで選んで読み込む */
export function CsvDropZone({ onFile, loading, error, disabled }: Props) {
  const [over, setOver] = useState(false);
  const id = useId();
  const off = disabled || loading;
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (f && !off) onFile?.(f);
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: ドロップはマウス操作の補助。キーボードは「ファイルを選ぶ」で同じことができる
    <div
      className="drop"
      data-over={over || undefined}
      data-error={!!error || undefined}
      aria-disabled={off || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        if (!off) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden className="drop__icon">
        <path d="M12 3v12m0-12l-4 4m4-4l4 4M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4" />
      </svg>
      <p className="drop__title">
        {loading ? "読み込み中…" : over ? "ここで離してください" : "CSVファイルをドロップ"}
      </p>
      <p className="drop__hint">
        1列目＝表面、2列目＝裏面、3列目＝タグ（省略可・複数は「;」区切り）
        <br />
        UTF-8 / Shift_JIS 対応
      </p>
      <input
        id={id}
        type="file"
        accept=".csv,text/csv"
        className="visually-hidden file-input"
        disabled={off}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile?.(f);
          e.target.value = ""; // 同じファイルを続けて選べるようにする
        }}
      />
      <label htmlFor={id} className="btn btn--secondary btn--md" aria-disabled={off || undefined}>
        ファイルを選ぶ
      </label>
      {error && (
        <p className="drop__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
