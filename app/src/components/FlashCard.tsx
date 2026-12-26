import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { pageCount } from "../lib";
import { StarToggle } from "./StarToggle";

type Props = {
  question: string;
  answer: string;
  /** 問題として見せている面（裏→表モードでは「裏」） */
  questionSide: "表" | "裏";
  flipped: boolean;
  onFlip?: () => void;
  starred: boolean;
  onToggleStar?: () => void;
  disabled?: boolean;
};

/** ページの間隔（px）。styles.css の .flash__track の column-gap と揃える */
const GAP = 24;
/** これ以上横に動いたらスワイプとみなす（px） */
const SWIPE = 30;

/**
 * 食パンの形をした単語カード。クリック / Enter / Space でめくる。
 * 枠に入りきらない文は、文字の部分を左右にスワイプ（または ‹ › / ← →）してページ送りする
 */
export function FlashCard({
  question,
  answer,
  questionSide,
  flipped,
  onFlip,
  starred,
  onToggleStar,
  disabled,
}: Props) {
  const answerSide = questionSide === "表" ? "裏" : "表";
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const frontRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);

  // カードが変わる・めくると1ページ目に戻す
  useEffect(() => setPage(0), [flipped, question, answer]);

  // 見えている面の文字が何ページ分あるかを測る（段組みで横にあふれた幅から数える）
  useLayoutEffect(() => {
    const pager = (flipped ? backRef : frontRef).current;
    const track = pager?.firstElementChild;
    if (!pager || !track) return;
    const measure = () => setPages(pageCount(track.scrollWidth, pager.clientWidth, GAP));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pager);
    return () => ro.disconnect();
  }, [flipped, question, answer, pages]);

  const go = (d: number) => setPage((p) => Math.min(pages - 1, Math.max(0, p + d)));

  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX;
    // 文字の外で指を離しても pointerup を受け取れるようにする
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) < SWIPE) return;
    swiped.current = true; // 直後に来るクリックでカードがめくれないようにする
    go(dx < 0 ? 1 : -1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  };

  const pager = (ref: typeof frontRef, text: string, visible: boolean) => (
    <>
      <span
        ref={ref}
        className="flash__pager"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        <span
          className="flash__text flash__track"
          data-paged={(visible && pages > 1) || undefined}
          style={{ transform: `translateX(calc(${visible ? -page : 0} * (100% + ${GAP}px)))` }}
        >
          {text}
        </span>
      </span>
      {/* マウス用の補助。キーボードは ← →、読み上げは下の aria-live で全文を伝える */}
      {visible && pages > 1 && (
        <span className="flash__nav" aria-hidden="true">
          <PageArrow label="‹" off={page === 0} onClick={() => go(-1)} />
          <span className="flash__dots">
            {Array.from({ length: pages }, (_, i) => (
              <i key={i} data-on={i === page || undefined} />
            ))}
          </span>
          <PageArrow label="›" off={page === pages - 1} onClick={() => go(1)} />
        </span>
      )}
    </>
  );

  return (
    <div className="flash">
      <button
        type="button"
        className="flash__card"
        data-flipped={flipped || undefined}
        onClick={() => {
          if (swiped.current) swiped.current = false;
          else onFlip?.();
        }}
        onKeyDown={onKeyDown}
        // 指のスワイプではクリックが起きず印が残るので、触れ始めるたびに消す
        onPointerDown={() => {
          swiped.current = false;
        }}
        disabled={disabled}
      >
        <span className="flash__face flash__face--front" aria-hidden={flipped}>
          <small>{questionSide}</small>
          {pager(frontRef, question, !flipped)}
          <span className="flash__hint">タップでめくる</span>
        </span>
        <span className="flash__face flash__face--back" aria-hidden={!flipped}>
          <small>{answerSide}</small>
          {pager(backRef, answer, flipped)}
          <span className="flash__sub">{question}</span>
        </span>
      </button>
      <div className="flash__star">
        <StarToggle
          starred={starred}
          onToggle={onToggleStar}
          disabled={disabled}
          label={`「${question}」にスター`}
        />
      </div>
      <p className="visually-hidden" aria-live="polite">
        {flipped ? `答え：${answer}` : ""}
      </p>
    </div>
  );
}

/** ページ送りの矢印。カード（ボタン）の中にあるので、押してもカードはめくらない */
function PageArrow({ label, off, onClick }: { label: string; off: boolean; onClick: () => void }) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: キーボードはカードの ← → で操作する
    <span
      className="flash__arrow"
      data-off={off || undefined}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {label}
    </span>
  );
}
