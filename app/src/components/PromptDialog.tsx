import { useRef, useState } from "react";
import { aiPrompt } from "../lib";
import { Button } from "./Button";
import { Modal } from "./Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  /** 単語帳に登録済みのタグ（依頼文に入れて、タグ名をそろえてもらう） */
  tags?: string[];
};

/** 生成AIに読み込み用 CSV を作ってもらうための依頼文（プロンプト）を表示し、コピーできるようにする */
export function PromptDialog({ open, onClose, tags }: Props) {
  const [status, setStatus] = useState<"copied" | "failed">();
  const ref = useRef<HTMLTextAreaElement>(null);
  const text = aiPrompt(tags);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      // クリップボードが使えないブラウザでは、全文を選んだ状態にして手でコピーしてもらう
      ref.current?.select();
      setStatus("failed");
    }
  };
  const close = () => {
    setStatus(undefined);
    onClose();
  };
  return (
    <Modal open={open} title="生成AI用のプロンプト" onClose={close}>
      <p className="dialog__lead">
        ChatGPT・Claude
        などに貼り付け、「テーマ」を書き換えて送ると、このアプリで読み込めるCSVを作ってもらえます。
      </p>
      <textarea
        ref={ref}
        className="field prompt__text"
        value={text}
        readOnly
        rows={14}
        aria-label="プロンプトの文章"
      />
      <p className="prompt__status" role="status">
        {status === "copied"
          ? "コピーしました。"
          : status === "failed"
            ? "コピーできませんでした。選択された文章をコピーしてください。"
            : ""}
      </p>
      <div className="dialog__actions">
        <Button variant="secondary" onClick={close}>
          閉じる
        </Button>
        <Button onClick={copy}>コピーする</Button>
      </div>
    </Modal>
  );
}
