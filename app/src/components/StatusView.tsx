import type { ReactNode } from "react";
import { PanIcon } from "./PanIcon";

type Props = {
  kind: "loading" | "error" | "empty";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

const pans = { loading: "tong", error: "koge", empty: "panya" } as const;

/** 読み込み中・エラー・データなしの共通表示 */
export function StatusView({ kind, title, children, action }: Props) {
  return (
    <div
      className={`status status--${kind}`}
      role={kind === "error" ? "alert" : "status"}
      aria-busy={kind === "loading" || undefined}
    >
      <PanIcon name={pans[kind]} size={120} decorative />
      <p className="status__title">{title}</p>
      {children && <p className="status__body">{children}</p>}
      {action}
    </div>
  );
}
