type Props = {
  starred: boolean;
  onToggle?: () => void;
  disabled?: boolean;
  /** 読み上げ用に、どのカードの⭐かを伝える */
  label?: string;
};

export function StarToggle({ starred, onToggle, disabled, label = "スター" }: Props) {
  return (
    <button
      type="button"
      className="star"
      aria-pressed={starred}
      aria-label={label}
      title={starred ? "スターを外す" : "スターを付ける"}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation(); // カードのめくり操作と区別する
        onToggle?.();
      }}
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
        <path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" />
      </svg>
    </button>
  );
}
