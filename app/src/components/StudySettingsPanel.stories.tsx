import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { defaultSettings } from "../lib";
import { sampleCards } from "../sampleData";
import { StudySettingsPanel } from "./StudySettingsPanel";

const meta = {
  component: StudySettingsPanel,
  args: { value: defaultSettings, onChange: () => {}, cards: sampleCards },
  render: (args) => {
    const [v, setV] = useState(args.value);
    return <StudySettingsPanel {...args} value={v} onChange={setV} />;
  },
  decorators: [(S) => <div style={{ width: 480 }}>{S()}</div>],
} satisfies Meta<typeof StudySettingsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoTimerAllCards: Story = {
  args: { value: { ...defaultSettings, direction: "random", timeLimit: null, count: null } },
};
export const WeakFirst: Story = { args: { value: { ...defaultSettings, pick: "weak", count: 5 } } };
export const PickEmpty: Story = {
  args: { value: { ...defaultSettings, pick: "once" } },
};
export const StarredOnlyEmpty: Story = {
  args: {
    value: { ...defaultSettings, starredOnly: true },
    cards: sampleCards.map((c) => ({ ...c, starred: false })),
  },
};
export const NoCards: Story = { args: { cards: [] } };
export const Disabled: Story = { args: { disabled: true } };
