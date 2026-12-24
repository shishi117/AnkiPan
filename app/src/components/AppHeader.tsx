import type { ReactNode } from "react";
import { Button } from "./Button";
import { PanIcon } from "./PanIcon";

type Props = {
  title?: string;
  onBack?: () => void;
  actions?: ReactNode;
};

export function AppHeader({ title, onBack, actions }: Props) {
  return (
    <header className="header">
      {onBack ? (
        <Button variant="ghost" onClick={onBack}>
          ← 戻る
        </Button>
      ) : (
        <span className="header__logo">
          <PanIcon name="toast" size={36} decorative />
          MemoryToast
        </span>
      )}
      {title && <h1 className="header__title">{title}</h1>}
      <div className="header__actions">{actions}</div>
    </header>
  );
}
