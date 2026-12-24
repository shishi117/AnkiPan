import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleDecks } from "../sampleData";
import { DeckGrid } from "./DeckGrid";

const meta = {
  component: DeckGrid,
  args: { decks: sampleDecks },
  parameters: { layout: "padded" },
} satisfies Meta<typeof DeckGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { status: "loading" } };
export const ErrorState: Story = {
  name: "Error",
  args: { status: "error", error: "保存フォルダへのアクセスが許可されていません。" },
};
export const Empty: Story = { args: { decks: [] } };
export const Disabled: Story = { args: { disabled: true } };
