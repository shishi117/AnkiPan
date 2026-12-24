import type { DeckPanName } from "./components/PanIcon";

export type Card = {
  id: string;
  front: string;
  back: string;
  starred: boolean;
  /** 「分かった」を押した回数 */
  correct: number;
  /** 回答した回数（分かった＋分からなかった） */
  attempts: number;
};

export type Deck = {
  id: string;
  name: string;
  icon: DeckPanName;
  cards: Card[];
};

/** 出題方向: 表→裏 / 裏→表 / ランダム混在 */
export type Direction = "front" | "back" | "random";

export type StudySettings = {
  direction: Direction;
  /** 制限時間（秒）。null は制限なし */
  timeLimit: number | null;
  starredOnly: boolean;
};

/** 同じ表面の語句が既に登録済みだったときの比較行 */
export type Duplicate = {
  /** 比較対象の登録済みカード */
  existingId: string;
  front: string;
  existingBack: string;
  incomingBack: string;
};

/** 重複時の選択: 既存を残す / 新しい方にする / 両方残す */
export type DuplicateChoice = "existing" | "incoming" | "both";

/** 正答率（0〜1）。未回答なら null */
export const accuracyOf = (c: Pick<Card, "correct" | "attempts">) =>
  c.attempts ? c.correct / c.attempts : null;

/** 保存ファイル（ankipan.json）の中身 */
export type AppData = {
  version: 1;
  decks: Deck[];
  settings: StudySettings;
};
