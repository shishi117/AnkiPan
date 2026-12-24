import { describe, expect, it } from "vitest";
import {
  applyImport,
  buildQueue,
  decodeCsv,
  defaultSettings,
  newCard,
  parseCsv,
  parseData,
  planImport,
  toRows,
} from "./lib";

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
  const cards = ["a", "b", "c"].map((x, i) => ({
    ...newCard({ front: x, back: x }, x),
    starred: i === 1,
  }));
  it("全カードを1回ずつ出し、⭐のみ・出題方向に従う", () => {
    const q = buildQueue(cards, defaultSettings);
    expect(q.map((i) => i.cardId).sort()).toEqual(["a", "b", "c"]);
    expect(q.every((i) => i.side === "表")).toBe(true);
    expect(buildQueue(cards, { ...defaultSettings, starredOnly: true, direction: "back" })).toEqual(
      [{ cardId: "b", side: "裏" }],
    );
    const sides = buildQueue(cards, { ...defaultSettings, direction: "random" }, () => 0.9).map(
      (i) => i.side,
    );
    expect(sides).toEqual(["裏", "裏", "裏"]);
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
    const ok = parseData(
      JSON.stringify({ version: 1, decks: [deck], settings: { timeLimit: "x" } }),
    );
    expect(ok.decks).toHaveLength(1);
    expect(ok.settings).toEqual(defaultSettings);
    expect(() => parseData("{")).toThrow();
    expect(() =>
      parseData(JSON.stringify({ version: 1, decks: [{ ...deck, icon: "pizza" }] })),
    ).toThrow();
  });
});
