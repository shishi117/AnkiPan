import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta = { component: Button, args: { children: "はじめる" } } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "キャンセル" } };
export const Ghost: Story = { args: { variant: "ghost", children: "戻る" } };
export const Good: Story = { args: { variant: "good", size: "lg", children: "分かった" } };
export const Bad: Story = { args: { variant: "bad", size: "lg", children: "分からなかった" } };
export const Loading: Story = { args: { loading: true, children: "保存中…" } };
export const Disabled: Story = { args: { disabled: true } };
