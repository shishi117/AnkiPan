import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderPrompt } from "./FolderPrompt";

const meta = { component: FolderPrompt, args: { mode: "first" } } satisfies Meta<
  typeof FolderPrompt
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const First: Story = {};
export const Reconnect: Story = { args: { mode: "reconnect" } };
export const Loading: Story = { args: { loading: true } };
export const ErrorState: Story = {
  name: "Error",
  args: { error: "フォルダへのアクセスが許可されませんでした。" },
};
export const Unsupported: Story = { args: { mode: "unsupported" } };
