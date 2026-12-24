// パンのイラスト（いらすとや https://www.irasutoya.com/ ）
const files = import.meta.glob<string>("../assets/pan/*.webp", { eager: true, import: "default" });

/** 単語帳アイコンに使えるパン */
export const deckPans = {
  shokupan: "食パン",
  toast: "トースト",
  croissant: "クロワッサン",
  melonpan: "メロンパン",
  shiopan: "塩パン",
  jamtoast: "ジャムトースト",
  kamepan: "かめパン",
  chocomelon: "チョコチップメロンパン",
  harinezumi: "ハリネズミパン",
  boule: "ブール",
} as const;

/** 状態表示用のイラスト（エラー: 焦げたトースト / データなし: パン屋 / 読み込み中: トング） */
const statusPans = { koge: "焦げたトースト", panya: "パン屋", tong: "トング" } as const;

export type DeckPanName = keyof typeof deckPans;
export type PanName = DeckPanName | keyof typeof statusPans;

const labels: Record<PanName, string> = { ...deckPans, ...statusPans };

type Props = {
  name: PanName;
  size?: number;
  /** 装飾目的なら true（読み上げ対象外にする） */
  decorative?: boolean;
};

export function PanIcon({ name, size = 64, decorative = false }: Props) {
  return (
    <img
      className="pan-icon"
      src={files[`../assets/pan/${name}.webp`]}
      width={size}
      height={size}
      alt={decorative ? "" : labels[name]}
      draggable={false}
    />
  );
}
