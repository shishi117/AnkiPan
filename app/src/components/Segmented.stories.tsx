import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Segmented } from "./Segmented";

const options = [
  ["front", "表 → 裏"],
  ["back", "裏 → 表"],
  ["random", "ランダム"],
] as const;

const meta = {
  component: Segmented,
  args: { name: "dir", options, value: "front", onChange: () => {} },
  render: (args) => {
    const [v, setV] = useState(args.value);
    return (
      <fieldset style={{ border: 0 }}>
        <legend>出題方向</legend>
        <Segmented {...args} value={v} onChange={setV} />
      </fieldset>
    );
  },
} satisfies Meta<typeof Segmented>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
