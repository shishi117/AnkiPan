import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeckForm } from "./DeckForm";

const meta = {
  component: DeckForm,
  decorators: [(S) => <div style={{ width: 520 }}>{S()}</div>],
} satisfies Meta<typeof DeckForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = { args: { initialName: "日本史 年号", initialIcon: "melonpan" } };
export const Saving: Story = { args: { initialName: "日本史 年号", saving: true } };
export const ErrorState: Story = {
  name: "Error",
  args: {
    initialName: "日本史 年号",
    error: "保存できませんでした。保存フォルダを確認してください。",
  },
};
