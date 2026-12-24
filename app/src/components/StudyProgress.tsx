type Props = { current: number; total: number; known: number };

/** 何枚目か・何枚分かったか */
export function StudyProgress({ current, total, known }: Props) {
  return (
    <div className="progress">
      <span className="progress__text">
        {current} / {total} 枚目
        <small>分かった {known}</small>
      </span>
      <progress max={total} value={current} aria-label="進み具合" />
    </div>
  );
}
