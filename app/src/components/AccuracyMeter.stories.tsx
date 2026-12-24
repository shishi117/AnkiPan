import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccuracyMeter } from "./AccuracyMeter";

const meta = {
  component: AccuracyMeter,
  args: { value: 0.72 },
  decorators: [(S) => <div style={{ width: 260 }}>{S()}</div>],
} satisfies Meta<typeof AccuracyMeter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Kitsune: Story = {};
export const Kongari: Story = { args: { value: 0.93 } };
export const Namayake: Story = { args: { value: 0.2 } };
export const NoData: Story = { args: { value: null } };
export const Compact: Story = { args: { compact: true } };
