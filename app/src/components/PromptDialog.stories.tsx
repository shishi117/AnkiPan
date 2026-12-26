import type { Meta, StoryObj } from "@storybook/react-vite";
import { PromptDialog } from "./PromptDialog";

const meta = {
  component: PromptDialog,
  args: { open: true, onClose: () => {} },
} satisfies Meta<typeof PromptDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 単語帳一覧から開いたとき（タグの例なし） */
export const Default: Story = {};
/** 単語帳の詳細から開いたとき（登録済みのタグを入れる） */
export const WithTags: Story = { args: { tags: ["セキュリティ", "ストレージ", "頻出"] } };
