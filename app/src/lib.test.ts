import { describe, expect, it } from "vitest";
import {
  applyImport,
  buildQueue,
  decodeCsv,
  defaultSettings,
  matchesQuery,
  newCard,
  pageCount,
  parseCsv,
  parseData,
  planImport,
  type Row,
  splitTags,
  tagsOf,
  toCsv,
  toRows,
} from "./lib";
import type { StudySettings } from "./types";

const row = (front: string, back: string, tags: string[] = []): Row => ({ front, back, tags });

describe("decodeCsv", () => {
  it("UTF-8 と Shift_JIS を読み分ける", () => {
    expect(decodeCsv(new TextEncoder().encode("\uFEFFapple,りんご").buffer)).toBe("apple,りんご");
    // 「りんご」の Shift_JIS バイト列
    const sjis = new Uint8Array([0x61, 0x2c, 0x82, 0xe8, 0x82, 0xf1, 0x82, 0xb2]);
    expect(decodeCsv(sjis.buffer)).toBe("a,りんご");
  });
});

describe("parseCsv / toRows", () => {
  it("引用符・改行・見出し行・空欄を扱う", () => {
    const text = '表面,裏面\r\napple,りんご\r\n"a, b","1行目\n2行目"\n"say ""hi""",挨拶\n\nonly,\n';
    const records = parseCsv(text);
    expect(records[2]).toEqual(["a, b", "1行目\n2行目"]);
    expect(toRows(records)).toEqual({
      rows: [row("apple", "りんご"), row("a, b", "1行目\n2行目"), row('say "hi"', "挨拶")],
      skipped: 1,
    });
  });

  it("3列目のタグを「;」「；」で分け、空白・空・重複を除く", () => {
    expect(splitTags(" セキュリティ ;頻出；;頻出 ")).toEqual(["セキュリティ", "頻出"]);
    expect(toRows(parseCsv("表面,裏面,タグ\nS3,ストレージ,基本;ストレージ")).rows).toEqual([
      row("S3", "ストレージ", ["基本", "ストレージ"]),
    ]);
  });

  it("見出しでない1行目は残す", () => {
    expect(toRows(parseCsv("dog,犬\ncat,猫")).rows).toHaveLength(2);
  });
});

describe("planImport / applyImport", () => {
  const existing = [
    newCard({ front: "apple", back: "りんご" }, "a"),
    newCard({ front: "dog", back: "犬" }, "d"),
  ];
  existing[0] = { ...existing[0], starred: true, correct: 3, attempts: 4 };
  existing[1] = { ...existing[1], tags: ["動物"] };
  const plan = planImport(existing, [
    row("apple", "林檎", ["果物"]),
    row("dog", "犬", ["動物", "ペット"]),
    row("cat", "猫", ["動物"]),
    row("cat", "猫", ["ペット"]),
  ]);

  it("新規・重複・完全一致に分け、同じ行のタグはまとめる", () => {
    expect(plan.fresh).toEqual([row("cat", "猫", ["動物", "ペット"])]);
    expect(plan.duplicates).toEqual([
      {
        existingId: "a",
        front: "apple",
        existingBack: "りんご",
        incomingBack: "林檎",
        incomingTags: ["果物"],
      },
    ]);
    expect(plan.same).toBe(2);
    // 登録済みと同じ行でも、新しいタグがあれば足す
    expect(plan.tagged).toEqual([{ existingId: "d", tags: ["動物", "ペット"] }]);
    expect(planImport(existing, [row("dog", "犬", ["動物"])]).tagged).toEqual([]);
  });

  it("選択どおりに反映する", () => {
    let n = 0;
    const id = () => `n${n++}`;
    const keep = applyImport(existing, plan, ["existing"], id);
    expect(keep.map((c) => c.back)).toEqual(["りんご", "犬", "猫"]);
    expect(keep[1].tags).toEqual(["動物", "ペット"]);
    const replaced = applyImport(existing, plan, ["incoming"], id);
    expect(replaced[0]).toMatchObject({
      back: "林檎",
      starred: true,
      correct: 3,
      attempts: 4,
      tags: ["果物"],
    });
    const both = applyImport(existing, plan, ["both"], id);
    expect(both.map((c) => c.back)).toEqual(["りんご", "犬", "猫", "林檎"]);
  });
});

describe("buildQueue", () => {
  const all: StudySettings = { ...defaultSettings, count: null };
  const cards = ["a", "b", "c"].map((x, i) => ({
    ...newCard({ front: x, back: x }, x),
    starred: i === 1,
  }));
  it("全カードを1回ずつ出し、⭐のみ・出題方向に従う", () => {
    const q = buildQueue(cards, all);
    expect(q.map((i) => i.cardId).sort()).toEqual(["a", "b", "c"]);
    expect(q.every((i) => i.side === "表")).toBe(true);
    expect(buildQueue(cards, { ...all, starredOnly: true, direction: "back" })).toEqual([
      { cardId: "b", side: "裏" },
    ]);
    const sides = buildQueue(cards, { ...all, direction: "random" }, () => 0.9).map((i) => i.side);
    expect(sides).toEqual(["裏", "裏", "裏"]);
  });

  // id: 正答数/回答数
  const stats: [string, number, number][] = [
    ["new1", 0, 0],
    ["new2", 0, 0],
    ["perfect", 3, 3],
    ["once", 0, 1],
    ["half", 1, 2],
    ["half2", 2, 4],
    ["third", 1, 3],
  ];
  const deck = stats.map(([id, correct, attempts]) => ({
    ...newCard({ front: id, back: id }, id),
    correct,
    attempts,
  }));
  const ids = (s: Partial<typeof all>, rand?: () => number) =>
    buildQueue(deck, { ...all, ...s }, rand)
      .map((i) => i.cardId)
      .sort();

  it("枚数で切り、足りなければある分だけ出す", () => {
    expect(ids({ count: 3 })).toHaveLength(3);
    expect(ids({ count: 10 })).toHaveLength(7);
  });

  it("絞り方の条件で選ぶ", () => {
    expect(ids({ pick: "unanswered" })).toEqual(["new1", "new2"]);
    expect(ids({ pick: "once" })).toEqual(["once"]);
    // 100%・未回答を除き、正答率の低い順
    expect(ids({ pick: "weak" })).toEqual(["half", "half2", "once", "third"]);
    expect(ids({ pick: "weak", count: 2 })).toEqual(["once", "third"]);
  });

  it("タグで絞る（どれか / すべて）。単語帳に無いタグは無視する", () => {
    const tagged = [
      { ...newCard(row("s3", "s3"), "s3"), tags: ["ストレージ", "基本"] },
      { ...newCard(row("iam", "iam"), "iam"), tags: ["セキュリティ", "基本"] },
      { ...newCard(row("waf", "waf"), "waf"), tags: ["セキュリティ"] },
    ];
    const pick = (tags: string[], tagMatch: "any" | "all") =>
      buildQueue(tagged, { ...all, tags, tagMatch })
        .map((i) => i.cardId)
        .sort();
    expect(tagsOf(tagged)).toEqual(["ストレージ", "基本", "セキュリティ"]);
    expect(pick(["セキュリティ", "ストレージ"], "any")).toEqual(["iam", "s3", "waf"]);
    expect(pick(["セキュリティ", "基本"], "all")).toEqual(["iam"]);
    expect(pick(["セキュリティ", "消えたタグ"], "all")).toEqual(["iam", "waf"]);
    expect(pick([], "all")).toHaveLength(3);
  });

  it("正答率下位で同率のときはランダムに選ぶ", () => {
    const seen = new Set<string>();
    for (const r of [0, 0.3, 0.6, 0.99]) seen.add(ids({ pick: "weak", count: 3 }, () => r).join());
    expect([...seen].sort()).toEqual(["half,once,third", "half2,once,third"]);
  });
});

describe("matchesQuery", () => {
  const c = { front: "Apple", back: "リンゴ" };
  it("表面・裏面・タグを、大文字小文字・全角半角を区別せず探す", () => {
    expect(matchesQuery(c, "app")).toBe(true);
    expect(matchesQuery(c, "ＡＰＰ")).toBe(true);
    expect(matchesQuery(c, "ﾘﾝｺﾞ")).toBe(true);
    expect(matchesQuery(c, " ")).toBe(true);
    expect(matchesQuery(c, "dog")).toBe(false);
    expect(matchesQuery({ ...c, tags: ["果物"] }, "果物")).toBe(true);
  });
});

describe("parseData", () => {
  it("正しいデータは読み、壊れたデータは例外にする", () => {
    const deck = {
      id: "1",
      name: "英語",
      icon: "shokupan",
      cards: [{ id: "c", front: "a", back: "b", starred: false, correct: 0, attempts: 0 }],
    };
    // 設定が全体共通だった頃のファイル（単語帳に settings が無い）は初期値で補う
    const ok = parseData(
      JSON.stringify({ version: 1, decks: [deck], settings: { timeLimit: null } }),
    );
    expect(ok.decks).toHaveLength(1);
    expect(ok.decks[0].settings).toEqual(defaultSettings);
    const custom = { ...defaultSettings, timeLimit: null, count: null, pick: "weak" };
    const kept = parseData(JSON.stringify({ version: 1, decks: [{ ...deck, settings: custom }] }));
    expect(kept.decks[0].settings).toEqual(custom);
    const bad = { timeLimit: "x", count: -1, pick: "toString", direction: "up" };
    const fixed = parseData(JSON.stringify({ version: 1, decks: [{ ...deck, settings: bad }] }));
    expect(fixed.decks[0].settings).toEqual(defaultSettings);
    // タグが無かった頃のカードは空のタグにする
    expect(ok.decks[0].cards[0].tags).toEqual([]);
    expect(() => parseData("{")).toThrow();
    expect(() =>
      parseData(JSON.stringify({ version: 1, decks: [{ ...deck, icon: "pizza" }] })),
    ).toThrow();
  });
});

describe("pageCount", () => {
  it("あふれた幅からページ数を数える（端数の誤差は吸収）", () => {
    expect(pageCount(300, 300, 24)).toBe(1);
    expect(pageCount(624, 300, 24)).toBe(2);
    expect(pageCount(948.4, 300, 24)).toBe(3);
    expect(pageCount(0, 300, 24)).toBe(1);
    expect(pageCount(500, 0, 24)).toBe(1); // 非表示などで幅が測れないとき
  });
});

describe("toCsv", () => {
  it("読み込みと同じ形で書き出し、読み直すと元に戻る", () => {
    const cards = [
      { ...newCard(row("a, b", '言う"hi"\n2行目'), "1"), tags: ["x", "y"] },
      newCard(row("dog", "犬"), "2"),
    ];
    const csv = toCsv(cards);
    expect(csv.split("\r\n")[0]).toBe("表面,裏面,タグ");
    expect(toRows(parseCsv(csv)).rows).toEqual([
      row("a, b", '言う"hi"\n2行目', ["x", "y"]),
      row("dog", "犬"),
    ]);
  });
});
