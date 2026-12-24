import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppHeader } from "./AppHeader";

const meta = { component: AppHeader, parameters: { layout: "fullscreen" } } satisfies Meta<
  typeof AppHeader
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};
export const WithBack: Story = { args: { title: "英単語 ターゲット1900", onBack: () => {} } };
