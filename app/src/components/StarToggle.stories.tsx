import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { StarToggle } from "./StarToggle";

const meta = { component: StarToggle, args: { starred: false } } satisfies Meta<typeof StarToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { starred: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Interactive: Story = {
  render: () => {
    const [on, setOn] = useState(false);
    return <StarToggle starred={on} onToggle={() => setOn(!on)} />;
  },
};
