import { type DialogHTMLAttributes, useEffect, useId, useRef } from "react";

type Props = Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "title"> & {
  open: boolean;
  title: string;
  /** Esc キーで閉じようとしたとき */
  onClose?: () => void;
};

/** モーダル（他の操作を止めて表示する窓）。フォーカスを閉じ込め、Esc で onClose */
export function Modal({ open, title, onClose, children, ...rest }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault(); // 閉じるかどうかは呼び出し側が open で決める
        onClose?.();
      }}
      {...rest}
    >
      <h2 id={id} className="dialog__title">
        {title}
      </h2>
      {open && children}
    </dialog>
  );
}
