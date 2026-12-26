import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FlashCard } from "./FlashCard";

const meta = {
  component: FlashCard,
  args: {
    question: "ephemeral",
    answer: "はかない・つかの間の",
    questionSide: "表",
    flipped: false,
    starred: false,
  },
  render: (args) => {
    const [flipped, setFlipped] = useState(args.flipped);
    const [starred, setStarred] = useState(args.starred);
    return (
      <FlashCard
        {...args}
        flipped={flipped}
        onFlip={() => setFlipped(!flipped)}
        starred={starred}
        onToggleStar={() => setStarred(!starred)}
      />
    );
  },
} satisfies Meta<typeof FlashCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Front: Story = {};
export const Flipped: Story = { args: { flipped: true } };
export const Starred: Story = { args: { starred: true } };
export const BackToFront: Story = {
  args: { question: "はかない・つかの間の", answer: "ephemeral", questionSide: "裏" },
};
export const LongText: Story = {
  args: {
    question: "pneumonoultramicroscopicsilicovolcanoconiosis",
    answer: "珪性肺塵症（非常に細かい火山灰を吸い込むことで起こる肺の病気）",
  },
};
/** 枠に入りきらない裏面。文字の部分を左右にスワイプ（‹ › / ← →）してページ送り */
export const Paged: Story = {
  args: {
    question: "Amazon EMR",
    answer:
      "Hadoop・Spark等のビッグデータフレームワークを実行するマネージドクラスタープラットフォーム【由来】Elastic MapReduce。Map（分けて処理）→Reduce（まとめる）の分散処理を伸縮自在に",
    flipped: true,
  },
};
export const Disabled: Story = { args: { disabled: true } };
