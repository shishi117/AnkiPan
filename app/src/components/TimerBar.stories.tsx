import type { Meta, StoryObj } from "@storybook/react-vite";
import { TimerBar } from "./TimerBar";

const meta = {
  component: TimerBar,
  args: { remaining: 7, total: 10 },
  decorators: [(S) => <div style={{ width: 400 }}>{S()}</div>],
} satisfies Meta<typeof TimerBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Low: Story = { args: { remaining: 2 } };
export const TimeUp: Story = { args: { remaining: 0 } };
