import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleDecks } from "../sampleData";
import { DeckCard, DeckCardSkeleton } from "./DeckCard";

const meta = { component: DeckCard, args: { deck: sampleDecks[0] } } satisfies Meta<
  typeof DeckCard
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoCards: Story = { args: { deck: sampleDecks[3] } };
export const LongName: Story = {
  args: {
    deck: {
      ...sampleDecks[1],
      name: "とても長い単語帳の名前がここに入ります・高校3年 古文単語 総まとめ",
    },
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { render: () => <DeckCardSkeleton /> };
