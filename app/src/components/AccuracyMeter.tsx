type Props = {
  /** 正答率 0〜1。未回答なら null */
  value: number | null;
  compact?: boolean;
};

// 正答率をパンの焼き加減で表す（閾値は体感で決めた目安）
const bake = (v: number) => (v >= 0.8 ? "こんがり" : v >= 0.5 ? "きつね色" : "生焼け");

export function AccuracyMeter({ value, compact = false }: Props) {
  if (value === null) return <span className="meter meter--none">未学習</span>;
  const pct = Math.round(value * 100);
  const level = bake(value);
  return (
    <span className={`meter ${compact ? "meter--compact" : ""}`} data-level={level}>
      <span className="meter__bar" aria-hidden>
        <span className="meter__fill" style={{ width: `${pct}%` }} />
      </span>
      <span className="meter__text">
        正答率 {pct}%{!compact && <small>（{level}）</small>}
      </span>
    </span>
  );
}
