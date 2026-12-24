import type { Meta, StoryObj } from "@storybook/react-vite";
import { CsvDropZone } from "./CsvDropZone";

const meta = {
  component: CsvDropZone,
  decorators: [(S) => <div style={{ width: 480 }}>{S()}</div>],
} satisfies Meta<typeof CsvDropZone>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
export const ErrorState: Story = {
  name: "Error",
  args: { error: "2列（表面,裏面）の形式で読み込めませんでした。3行目を確認してください。" },
};
export const Disabled: Story = { args: { disabled: true } };
