// Storybook とプレビュー画面で使う見本データ
import { defaultSettings as settings } from "./lib";
import type { Card, Deck } from "./types";

const card = (
  id: number,
  front: string,
  back: string,
  correct = 0,
  attempts = 0,
  starred = false,
  tags: string[] = [],
): Card => ({
  id: String(id),
  front,
  back,
  correct,
  attempts,
  starred,
  tags,
});

export const sampleCards: Card[] = [
  card(1, "apple", "りんご", 9, 10, false, ["名詞", "基本"]),
  card(2, "ephemeral", "はかない・つかの間の", 2, 6, true, ["形容詞", "頻出"]),
  card(3, "ubiquitous", "どこにでもある", 4, 8, true, ["形容詞", "頻出"]),
  card(4, "serendipity", "思いがけない幸運な発見", 1, 5, false, ["名詞"]),
  card(5, "meticulous", "細心の注意を払った", 0, 0, false),
];

export const sampleDecks: Deck[] = [
  { id: "d1", name: "英単語 ターゲット1900", icon: "shokupan", cards: sampleCards, settings },
  { id: "d2", name: "日本史 年号", icon: "melonpan", cards: sampleCards.slice(0, 3), settings },
  { id: "d3", name: "元素記号", icon: "croissant", cards: sampleCards.slice(0, 1), settings },
  { id: "d4", name: "TOEIC 頻出熟語", icon: "kamepan", cards: [], settings },
];
