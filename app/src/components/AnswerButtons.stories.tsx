import type { Meta, StoryObj } from "@storybook/react-vite";
import { AnswerButtons } from "./AnswerButtons";

const meta = { component: AnswerButtons } satisfies Meta<typeof AnswerButtons>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const BeforeFlip: Story = { args: { disabled: true } };
export const Saving: Story = { args: { saving: true } };
export const TimedOut: Story = { args: { timedOut: true } };
