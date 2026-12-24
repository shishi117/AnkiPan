import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { sampleCards } from "../sampleData";
import { CardTable } from "./CardTable";

// スクロール確認用: カードが多い単語帳
const manyCards = Array.from({ length: 60 }, (_, i) => ({
  ...sampleCards[i % sampleCards.length],
  id: `m${i}`,
  front: `${sampleCards[i % sampleCards.length].front} ${i + 1}`,
}));

const meta = {
  component: CardTable,
  args: {
    cards: sampleCards,
    starredOnly: false,
    onStarredOnlyChange: () => {},
    query: "",
    onQueryChange: () => {},
  },
  parameters: { layout: "padded" },
  render: (args) => {
    const [cards, setCards] = useState(args.cards);
    const [only, setOnly] = useState(args.starredOnly);
    const [query, setQuery] = useState(args.query);
    return (
      <CardTable
        {...args}
        cards={cards}
        starredOnly={only}
        onStarredOnlyChange={setOnly}
        query={query}
        onQueryChange={setQuery}
        onToggleStar={(id) =>
          setCards(cards.map((c) => (c.id === id ? { ...c, starred: !c.starred } : c)))
        }
      />
    );
  },
} satisfies Meta<typeof CardTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const StarredOnly: Story = { args: { starredOnly: true } };
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { cards: [] } };
export const StarredEmpty: Story = {
  args: { cards: sampleCards.map((c) => ({ ...c, starred: false })), starredOnly: true },
};
export const Disabled: Story = { args: { disabled: true } };
export const ManyCards: Story = { args: { cards: manyCards } };
export const Searching: Story = { args: { query: "ub" } };
export const SearchNoMatch: Story = { args: { query: "zzz" } };
