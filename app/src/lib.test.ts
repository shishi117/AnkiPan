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
  toRows,
} from "./lib";
import type { StudySettings } from "./types";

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
      rows: [
        { front: "apple", back: "りんご" },
        { front: "a, b", back: "1行目\n2行目" },
        { front: 'say "hi"', back: "挨拶" },
      ],
      skipped: 1,
    });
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
  const plan = planImport(existing, [
    { front: "apple", back: "林檎" },
    { front: "dog", back: "犬" },
    { front: "cat", back: "猫" },
    { front: "cat", back: "猫" },
  ]);

  it("新規・重複・完全一致に分ける", () => {
    expect(plan.fresh).toEqual([{ front: "cat", back: "猫" }]);
    expect(plan.duplicates).toEqual([
      { existingId: "a", front: "apple", existingBack: "りんご", incomingBack: "林檎" },
    ]);
    expect(plan.same).toBe(2);
  });

  it("選択どおりに反映する", () => {
    let n = 0;
    const id = () => `n${n++}`;
    const keep = applyImport(existing, plan, ["existing"], id);
    expect(keep.map((c) => c.back)).toEqual(["りんご", "犬", "猫"]);
    const replaced = applyImport(existing, plan, ["incoming"], id);
    expect(replaced[0]).toMatchObject({ back: "林檎", starred: true, correct: 3, attempts: 4 });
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

  it("正答率下位で同率のときはランダムに選ぶ", () => {
    const seen = new Set<string>();
    for (const r of [0, 0.3, 0.6, 0.99]) seen.add(ids({ pick: "weak", count: 3 }, () => r).join());
    expect([...seen].sort()).toEqual(["half,once,third", "half2,once,third"]);
  });
});

describe("matchesQuery", () => {
  const c = { front: "Apple", back: "リンゴ" };
  it("表面・裏面を、大文字小文字・全角半角を区別せず探す", () => {
    expect(matchesQuery(c, "app")).toBe(true);
    expect(matchesQuery(c, "ＡＰＰ")).toBe(true);
    expect(matchesQuery(c, "ﾘﾝｺﾞ")).toBe(true);
    expect(matchesQuery(c, " ")).toBe(true);
    expect(matchesQuery(c, "dog")).toBe(false);
  });
});

describe("parseData", () => {
  it("正しいデータは読み、壊れたデータは例外にする", () => {
    const deck = {
      id: "1",
      name: "英語",
      icon: "shokupan",
      cards: [newCard({ front: "a", back: "b" }, "c")],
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
