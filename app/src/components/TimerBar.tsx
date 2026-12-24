type Props = {
  /** 残り秒数 */
  remaining: number;
  total: number;
};

/** めくるまでの残り時間。残り3割を切ると色が変わる */
export function TimerBar({ remaining, total }: Props) {
  const ratio = total ? Math.max(0, remaining) / total : 0;
  return (
    <div className="timer" data-low={ratio <= 0.3 || undefined}>
      <span className="timer__bar" aria-hidden>
        <span className="timer__fill" style={{ width: `${ratio * 100}%` }} />
      </span>
      <span className="timer__text" role="timer">
        残り {Math.ceil(Math.max(0, remaining))} 秒
      </span>
    </div>
  );
}
