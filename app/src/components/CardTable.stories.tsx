import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { sampleCards } from "../sampleData";
import { CardTable } from "./CardTable";

const meta = {
  component: CardTable,
  args: { cards: sampleCards, starredOnly: false, onStarredOnlyChange: () => {} },
  parameters: { layout: "padded" },
  render: (args) => {
    const [cards, setCards] = useState(args.cards);
    const [only, setOnly] = useState(args.starredOnly);
    return (
      <CardTable
        {...args}
        cards={cards}
        starredOnly={only}
        onStarredOnlyChange={setOnly}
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
