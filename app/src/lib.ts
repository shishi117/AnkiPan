// CSV 読み込み・重複判定・出題順・保存データ検証（画面に依存しない処理）
import { deckPans } from "./components/PanIcon";
import {
  type AppData,
  accuracyOf,
  type Card,
  type Deck,
  type Duplicate,
  type DuplicateChoice,
  type PickMode,
  type StudySettings,
  type TagMatch,
} from "./types";

export type Row = { front: string; back: string; tags: string[] };

/** タグの区切り文字（CSV の3列目）。全角の「；」も受け付ける */
const TAG_SEP = ";";

/** 「;」区切りのタグを配列にする（前後の空白・空・重複を除く） */
export const splitTags = (text: string) => [
  ...new Set(
    text
      .split(/[;；]/)
      .map((t) => t.trim())
      .filter(Boolean),
  ),
];

/** タグを重複なしでつなげる（順番は先に出たものから） */
const unionTags = (a: string[], b: string[]) => [...new Set([...a, ...b])];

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

/** 1列目＝表面、2列目＝裏面、3列目＝タグ（省略可）。表面か裏面が空の行は読み飛ばして数える */
export function toRows(records: string[][]): { rows: Row[]; skipped: number } {
  const body = records.length && isHeader(records[0]) ? records.slice(1) : records;
  const rows: Row[] = [];
  for (const r of body) {
    const front = (r[0] ?? "").trim();
    const back = (r[1] ?? "").trim();
    if (front && back) rows.push({ front, back, tags: splitTags(r[2] ?? "") });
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
  /** 読み飛ばした行のうち、登録済みカードに無いタグを持っていた分（タグだけ足す） */
  tagged: { existingId: string; tags: string[] }[];
};

/** 取り込み内容を、新規・重複（要確認）・完全一致（読み飛ばし）に分ける */
export function planImport(existing: Card[], rows: Row[]): ImportPlan {
  const byFront = new Map<string, Card[]>();
  for (const c of existing) byFront.set(c.front, [...(byFront.get(c.front) ?? []), c]);
  // 同じファイル内で2回目以降に出た行は、1回目の行にタグだけ足す（キーごとの足し方を覚えておく）
  const addTags = new Map<string, (tags: string[]) => void>();
  const plan: ImportPlan = { fresh: [], duplicates: [], same: 0, tagged: [] };
  for (const r of rows) {
    const key = `${r.front}\u0000${r.back}`;
    const again = addTags.get(key);
    const olds = byFront.get(r.front);
    const same = olds?.find((c) => c.back === r.back);
    if (again) {
      plan.same++;
      again(r.tags);
    } else if (same) {
      plan.same++;
      const t = { existingId: same.id, tags: same.tags };
      plan.tagged.push(t);
      addTags.set(key, (tags) => {
        t.tags = unionTags(t.tags, tags);
      });
    } else if (olds) {
      const d = {
        existingId: olds[0].id,
        front: r.front,
        existingBack: olds[0].back,
        incomingBack: r.back,
        incomingTags: [] as string[],
      };
      plan.duplicates.push(d);
      addTags.set(key, (tags) => {
        d.incomingTags = unionTags(d.incomingTags, tags);
      });
    } else {
      const row = { ...r, tags: [] as string[] };
      plan.fresh.push(row);
      addTags.set(key, (tags) => {
        row.tags = unionTags(row.tags, tags);
      });
    }
    if (!again) addTags.get(key)?.(r.tags);
  }
  // タグが増えないものは対象外（読み飛ばしの件数だけに数える）
  const before = new Map(existing.map((c) => [c.id, c.tags.length]));
  plan.tagged = plan.tagged.filter((t) => t.tags.length > (before.get(t.existingId) ?? 0));
  return plan;
}

export const newCard = (r: Omit<Row, "tags"> & { tags?: string[] }, id: string): Card => ({
  id,
  ...r,
  tags: r.tags ?? [],
  starred: false,
  correct: 0,
  attempts: 0,
});

/**
 * 選択結果を反映する。「新しい方」は⭐と正答率を引き継いで裏面を差し替え、タグは足す。
 * 表面・裏面とも同じ行のタグも、登録済みカードに足す（タグ付きの CSV を読み直すとタグが付く）
 */
export function applyImport(
  cards: Card[],
  plan: ImportPlan,
  choices: DuplicateChoice[],
  newId: () => string,
): Card[] {
  const patch = new Map<string, Partial<Card>>(
    plan.tagged.map((t) => [t.existingId, { tags: t.tags }]),
  );
  const added = plan.fresh.map((r) => newCard(r, newId()));
  plan.duplicates.forEach((d, i) => {
    if (choices[i] === "incoming")
      patch.set(d.existingId, {
        ...patch.get(d.existingId),
        back: d.incomingBack,
        tags: d.incomingTags,
      });
    if (choices[i] === "both")
      added.push(newCard({ front: d.front, back: d.incomingBack, tags: d.incomingTags }, newId()));
  });
  return [
    ...cards.map((c) => {
      const p = patch.get(c.id);
      return p ? { ...c, ...p, tags: unionTags(c.tags, p.tags ?? []) } : c;
    }),
    ...added,
  ];
}

/** 検索用に表記ゆれをそろえる（全角英数→半角・半角カナ→全角・大文字→小文字） */
const norm = (t: string) => t.normalize("NFKC").toLowerCase();

/** 表面・裏面・タグのどれかにキーワードを含むか。空白だけのキーワードは全件一致 */
export function matchesQuery(c: Pick<Card, "front" | "back"> & { tags?: string[] }, query: string) {
  const q = norm(query.trim());
  return [c.front, c.back, ...(c.tags ?? [])].some((t) => norm(t).includes(q));
}

export type QueueItem = { cardId: string; side: "表" | "裏" };

/** 配列をシャッフルした新しい配列（Fisher–Yates） */
function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const inPick: Record<PickMode, (c: Card) => boolean> = {
  random: () => true,
  weak: (c) => c.attempts > 0 && c.correct < c.attempts,
  unanswered: (c) => c.attempts === 0,
  once: (c) => c.attempts === 1,
};

/** 単語帳で使われているタグ（先に出たものから順に） */
export const tagsOf = (cards: Card[]) =>
  unionTags(
    [],
    cards.flatMap((c) => c.tags),
  );

/** タグの条件に合うか。選んだタグが空なら全件。単語帳に無くなったタグは条件から外す */
export function tagFilter(cards: Card[], tags: string[], match: TagMatch) {
  const used = new Set(tagsOf(cards));
  const sel = tags.filter((t) => used.has(t));
  if (!sel.length) return () => true;
  return (c: Card) => (match === "all" ? sel.every : sel.some).call(sel, (t) => c.tags.includes(t));
}

/** 絞り方の条件に合うカード（枚数で切る前） */
export function candidates(
  cards: Card[],
  s: Pick<StudySettings, "starredOnly" | "pick" | "tags" | "tagMatch">,
) {
  const inTags = tagFilter(cards, s.tags, s.tagMatch);
  return cards.filter((c) => (!s.starredOnly || c.starred) && inPick[s.pick](c) && inTags(c));
}

/** 出題順を作る。条件に合うカードから枚数分を選び（足りなければある分だけ）、シャッフルする。side は問題として見せる面 */
export function buildQueue(cards: Card[], s: StudySettings, rand = Math.random): QueueItem[] {
  const pool = shuffle(candidates(cards, s), rand);
  // 先にシャッフルしてから安定ソートするので、同じ正答率の中ではランダムになる
  if (s.pick === "weak") pool.sort((a, b) => (accuracyOf(a) ?? 0) - (accuracyOf(b) ?? 0));
  return shuffle(pool.slice(0, s.count ?? pool.length), rand).map((c) => ({
    cardId: c.id,
    side:
      s.direction === "front" ? "表" : s.direction === "back" ? "裏" : rand() < 0.5 ? "表" : "裏",
  }));
}

export const defaultSettings: StudySettings = {
  direction: "front",
  timeLimit: 15,
  starredOnly: false,
  tags: [],
  tagMatch: "any",
  count: 10,
  pick: "random",
};
export const emptyData = (): AppData => ({ version: 1, decks: [] });

const isStr = (v: unknown): v is string => typeof v === "string";
/** 文字列の配列として読む（タグが無かった頃のファイルは空にする） */
const strings = (v: unknown) => (Array.isArray(v) ? v.filter(isStr) : []);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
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

/** 学習設定を読む。無い・不正な項目は初期値にする（設定が全体共通だった頃のファイルも初期値で補う） */
function parseSettings(v: unknown): StudySettings {
  const s = (v ?? {}) as Record<string, unknown>;
  const d = defaultSettings;
  return {
    direction: ["front", "back", "random"].includes(s.direction as string)
      ? (s.direction as StudySettings["direction"])
      : d.direction,
    timeLimit:
      s.timeLimit === null
        ? null
        : isNum(s.timeLimit) && s.timeLimit > 0
          ? s.timeLimit
          : d.timeLimit,
    starredOnly: s.starredOnly === true,
    tags: strings(s.tags),
    tagMatch: s.tagMatch === "all" ? "all" : "any",
    count: s.count === null ? null : isNum(s.count) && s.count > 0 ? s.count : d.count,
    pick: Object.hasOwn(inPick, s.pick as string) ? (s.pick as PickMode) : d.pick,
  };
}

/** 保存ファイルを読み込む。壊れていたら例外（上書きして消さないため、呼び出し側は保存しない） */
export function parseData(text: string): AppData {
  const v = JSON.parse(text);
  if (v?.version !== 1 || !Array.isArray(v.decks) || !v.decks.every(isDeck))
    throw new Error("保存ファイル（ankipan.json）の形式が正しくありません。");
  return {
    version: 1,
    decks: v.decks.map((d: Deck) => ({
      ...d,
      cards: d.cards.map((c) => ({ ...c, tags: strings(c.tags) })),
      settings: parseSettings(d.settings),
    })),
  };
}

/**
 * 段組みで横にあふれた文字が何ページ分あるか。
 * 全体の幅 = ページ幅×n + 間隔×(n-1) なので逆算する。小数点以下の誤差は四捨五入で吸収
 */
export const pageCount = (scrollWidth: number, width: number, gap: number) =>
  width > 0 ? Math.max(1, Math.round((scrollWidth + gap) / (width + gap))) : 1;

/** CSV の1項目。カンマ・引用符・改行・前後の空白を含むときは "..." で囲む */
const csvField = (t: string) => (/[",\r\n]|^\s|\s$/.test(t) ? `"${t.replaceAll('"', '""')}"` : t);

/** 読み込みと同じ形（表面,裏面,タグ）の CSV にする。改行は CRLF（Excel 向け） */
export const toCsv = (cards: Card[]) =>
  [["表面", "裏面", "タグ"], ...cards.map((c) => [c.front, c.back, c.tags.join(TAG_SEP)])]
    .map((r) => r.map(csvField).join(","))
    .join("\r\n");

/** 生成AIに読み込み用 CSV を作ってもらうための依頼文。tags は登録済みのタグ（そろえてもらうため） */
export function aiPrompt(tags: string[] = []) {
  return [
    "暗記カードアプリに読み込むCSVを作ってください。",
    "",
    "# テーマ",
    "（ここに覚えたい内容を書く。例：AWS認定クラウドプラクティショナーの頻出サービス 50個）",
    "",
    "# 形式",
    "- 1行目は見出し行で「表面,裏面,タグ」とする",
    "- 1列目（表面）：覚える語句",
    "- 2列目（裏面）：意味・説明。覚えやすいよう、由来・語源・イメージも短く添える（1項目100文字程度まで・改行しない）",
    `- 3列目（タグ）：分類。複数あるときは「${TAG_SEP}」（半角セミコロン）で区切る。例：セキュリティ${TAG_SEP}頻出`,
    '- 項目にカンマ「,」や「"」を含むときは、項目全体を「"」で囲み、中の「"」は「""」と2つ重ねる',
    "- 同じ表面の語句を重複させない",
    "- 出力はCSVだけをコードブロックに書き、前後に説明文を付けない",
    ...(tags.length
      ? ["", "# 登録済みのタグ（同じ分類にはこの名前を使う）", tags.join(TAG_SEP)]
      : []),
  ].join("\n");
}
