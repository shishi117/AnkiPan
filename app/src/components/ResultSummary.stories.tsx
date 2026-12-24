import type { Meta, StoryObj } from "@storybook/react-vite";
import { ResultSummary } from "./ResultSummary";

const meta = { component: ResultSummary, args: { known: 34, total: 40 } } satisfies Meta<
  typeof ResultSummary
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Great: Story = {};
export const SoSo: Story = { args: { known: 24 } };
export const Burnt: Story = { args: { known: 8 } };
export const Saving: Story = { args: { saving: true } };
