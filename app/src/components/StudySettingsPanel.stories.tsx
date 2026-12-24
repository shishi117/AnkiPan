import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { StudySettings } from "../types";
import { StudySettingsPanel } from "./StudySettingsPanel";

const initial: StudySettings = { direction: "front", timeLimit: null, starredOnly: false };

const meta = {
  component: StudySettingsPanel,
  args: { value: initial, onChange: () => {}, totalCount: 40, starredCount: 6 },
  render: (args) => {
    const [v, setV] = useState(args.value);
    return <StudySettingsPanel {...args} value={v} onChange={setV} />;
  },
  decorators: [(S) => <div style={{ width: 480 }}>{S()}</div>],
} satisfies Meta<typeof StudySettingsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithTimer: Story = {
  args: { value: { direction: "random", timeLimit: 5, starredOnly: false } },
};
export const StarredOnlyEmpty: Story = {
  args: { value: { ...initial, starredOnly: true }, starredCount: 0 },
};
export const NoCards: Story = { args: { totalCount: 0, starredCount: 0 } };
export const Disabled: Story = { args: { disabled: true } };
