import type { Meta, StoryObj } from "@storybook/react-vite";
import { StudyProgress } from "./StudyProgress";

const meta = {
  component: StudyProgress,
  args: { current: 12, total: 40, known: 9 },
  decorators: [(S) => <div style={{ width: 400 }}>{S()}</div>],
} satisfies Meta<typeof StudyProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Start: Story = { args: { current: 1, known: 0 } };
export const Last: Story = { args: { current: 40, known: 31 } };
