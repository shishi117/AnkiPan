// CSV 読み込み・重複判定・出題順・保存データ検証（画面に依存しない処理）
import { deckPans } from "./components/PanIcon";
import type { AppData, Card, Deck, Duplicate, DuplicateChoice, StudySettings } from "./types";

export type Row = { front: string; back: string };

/** UTF-8 として読めなければ Shift_JIS（Windows の Excel が出す CSV）として読む */
export function decodeCsv(buf: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder("shift_jis").decode(buf);
  }
}

/** CSV（RFC 4180）を2次元配列にする。"..." 内のカンマ・改行・"" に対応。空行は除く */
export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      out.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  out.push(row);
  return out.filter((r) => r.some((c) => c.trim() !== ""));
}

// ponytail: 見出し行は「よくある列名か」で判定する簡易ヒューリスティック。外れたら1行目がカードとして入るだけ
const headerWords = new Set(
  "表,裏,表面,裏面,おもて,うら,問題,答え,単語,意味,語句,front,back,question,answer,word,meaning,term,definition".split(
    ",",
  ),
);
const isHeader = (r: string[]) =>
  r.length >= 2 &&
  headerWords.has(r[0].trim().toLowerCase()) &&
  headerWords.has(r[1].trim().toLowerCase());

/** 1列目＝表面、2列目＝裏面。どちらかが空の行は読み飛ばして数える */
export function toRows(records: string[][]): { rows: Row[]; skipped: number } {
  const body = records.length && isHeader(records[0]) ? records.slice(1) : records;
  const rows: Row[] = [];
  for (const r of body) {
    const front = (r[0] ?? "").trim();
    const back = (r[1] ?? "").trim();
    if (front && back) rows.push({ front, back });
  }
  return { rows, skipped: body.length - rows.length };
}

export type ImportPlan = {
  /** そのまま追加する行 */
  fresh: Row[];
  /** 表面が登録済みで裏面が違う行（ユーザーに選んでもらう） */
  duplicates: Duplicate[];
  /** 表面・裏面とも同じで読み飛ばした行数 */
  same: number;
};

/** 取り込み内容を、新規・重複（要確認）・完全一致（読み飛ばし）に分ける */
export function planImport(existing: Card[], rows: Row[]): ImportPlan {
  const byFront = new Map<string, Card[]>();
  for (const c of existing) byFront.set(c.front, [...(byFront.get(c.front) ?? []), c]);
  const seen = new Set<string>();
  const plan: ImportPlan = { fresh: [], duplicates: [], same: 0 };
  for (const r of rows) {
    const key = `${r.front}\u0000${r.back}`;
    const olds = byFront.get(r.front);
    if (seen.has(key) || olds?.some((c) => c.back === r.back)) plan.same++;
    else if (olds)
      plan.duplicates.push({
        existingId: olds[0].id,
        front: r.front,
        existingBack: olds[0].back,
        incomingBack: r.back,
      });
    else plan.fresh.push(r);
    seen.add(key);
  }
  return plan;
}

export const newCard = (r: Row, id: string): Card => ({
  id,
  ...r,
  starred: false,
  correct: 0,
  attempts: 0,
});

/** 選択結果を反映する。「新しい方」は⭐と正答率を引き継いで裏面だけ差し替える */
export function applyImport(
  cards: Card[],
  plan: ImportPlan,
  choices: DuplicateChoice[],
  newId: () => string,
): Card[] {
  const replace = new Map<string, string>();
  const added = plan.fresh.map((r) => newCard(r, newId()));
  plan.duplicates.forEach((d, i) => {
    if (choices[i] === "incoming") replace.set(d.existingId, d.incomingBack);
    if (choices[i] === "both")
      added.push(newCard({ front: d.front, back: d.incomingBack }, newId()));
  });
  return [
    ...cards.map((c) => (replace.has(c.id) ? { ...c, back: replace.get(c.id) ?? c.back } : c)),
    ...added,
  ];
}

export type QueueItem = { cardId: string; side: "表" | "裏" };

/** 出題順を作る（シャッフル）。side は問題として見せる面 */
export function buildQueue(cards: Card[], s: StudySettings, rand = Math.random): QueueItem[] {
  const items: QueueItem[] = cards
    .filter((c) => !s.starredOnly || c.starred)
    .map((c) => ({
      cardId: c.id,
      side:
        s.direction === "front" ? "表" : s.direction === "back" ? "裏" : rand() < 0.5 ? "表" : "裏",
    }));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export const defaultSettings: StudySettings = {
  direction: "front",
  timeLimit: null,
  starredOnly: false,
};
export const emptyData = (): AppData => ({ version: 1, decks: [], settings: defaultSettings });

const isStr = (v: unknown) => typeof v === "string";
const isNum = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isCard = (c: Card) =>
  isStr(c?.id) &&
  isStr(c.front) &&
  isStr(c.back) &&
  typeof c.starred === "boolean" &&
  isNum(c.correct) &&
  isNum(c.attempts);
const isDeck = (d: Deck) =>
  isStr(d?.id) &&
  isStr(d.name) &&
  d.icon in deckPans &&
  Array.isArray(d.cards) &&
  d.cards.every(isCard);

/** 保存ファイルを読み込む。壊れていたら例外（上書きして消さないため、呼び出し側は保存しない） */
export function parseData(text: string): AppData {
  const v = JSON.parse(text);
  if (v?.version !== 1 || !Array.isArray(v.decks) || !v.decks.every(isDeck))
    throw new Error("保存ファイル（ankipan.json）の形式が正しくありません。");
  const s = v.settings ?? {};
  return {
    version: 1,
    decks: v.decks,
    settings: {
      direction: ["front", "back", "random"].includes(s.direction) ? s.direction : "front",
      timeLimit: isNum(s.timeLimit) && s.timeLimit > 0 ? s.timeLimit : null,
      starredOnly: s.starredOnly === true,
    },
  };
}
