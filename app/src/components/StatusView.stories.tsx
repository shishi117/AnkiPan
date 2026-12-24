import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";
import { StatusView } from "./StatusView";

const meta = { component: StatusView } satisfies Meta<typeof StatusView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = { args: { kind: "loading", title: "読み込み中…" } };
export const ErrorState: Story = {
  name: "Error",
  args: {
    kind: "error",
    title: "読み込みに失敗しました",
    children: "保存フォルダにアクセスできません。",
    action: <Button variant="secondary">もう一度試す</Button>,
  },
};
export const Empty: Story = {
  args: {
    kind: "empty",
    title: "まだ単語帳がありません",
    children: "「新しい単語帳」から作ってみましょう。",
  },
};
