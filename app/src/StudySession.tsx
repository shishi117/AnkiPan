import { useEffect, useRef, useState } from "react";
import { AnswerButtons } from "./components/AnswerButtons";
import { FlashCard } from "./components/FlashCard";
import { StatusView } from "./components/StatusView";
import { StudyProgress } from "./components/StudyProgress";
import { TimerBar } from "./components/TimerBar";
import { buildQueue } from "./lib";
import type { Deck } from "./types";

type Props = {
  deck: Deck;
  onToggleStar: (cardId: string) => void;
  onAnswer: (cardId: string, known: boolean) => void;
  onFinish: (known: number, total: number) => void;
};

/** 1回分の学習。開始時に出題順を決め、1枚ずつ めくる → 自己採点 を繰り返す */
export function StudySession({ deck, onToggleStar, onAnswer, onFinish }: Props) {
  const [queue] = useState(() => buildQueue(deck.cards, deck.settings));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [known, setKnown] = useState(0);
  const limit = deck.settings.timeLimit;
  const [remaining, setRemaining] = useState(limit ?? 0);
  const box = useRef<HTMLDivElement>(null);

  // 制限時間: 時間切れで自動的にめくり、「分からなかった」扱いにする（記録は「次へ」を押したとき）
  useEffect(() => {
    if (!limit || flipped) return;
    const end = Date.now() + limit * 1000;
    setRemaining(limit);
    const t = setInterval(() => {
      const r = (end - Date.now()) / 1000;
      setRemaining(r);
      if (r <= 0) {
        setTimedOut(true);
        setFlipped(true);
      }
    }, 100);
    return () => clearInterval(t);
  }, [index, flipped, limit]);

  // 次のカードに移ったら、キーボードですぐめくれるようカードにフォーカスを戻す
  useEffect(() => {
    if (index < queue.length) box.current?.querySelector<HTMLElement>(".flash__card")?.focus();
  }, [index, queue.length]);

  const item = queue[index];
  const card = item && deck.cards.find((c) => c.id === item.cardId);
  if (!item || !card) return <StatusView kind="empty" title="出題できるカードがありません" />;

  const answer = (ok: boolean) => {
    onAnswer(card.id, ok);
    const k = known + (ok ? 1 : 0);
    if (index + 1 >= queue.length) return onFinish(k, queue.length);
    setKnown(k);
    setFlipped(false);
    setTimedOut(false);
    setIndex(index + 1);
  };

  const front = item.side === "表";
  return (
    <div className="screen--study" ref={box}>
      <StudyProgress current={index + 1} total={queue.length} known={known} />
      {limit && <TimerBar remaining={remaining} total={limit} />}
      <FlashCard
        key={index} // カードごとに作り直し、めくり戻しのアニメで次の答えが見えないようにする
        question={front ? card.front : card.back}
        answer={front ? card.back : card.front}
        questionSide={item.side}
        flipped={flipped}
        onFlip={() => setFlipped(true)}
        starred={card.starred}
        onToggleStar={() => onToggleStar(card.id)}
      />
      <AnswerButtons disabled={!flipped} timedOut={timedOut} onAnswer={answer} />
    </div>
  );
}
