import type { Meta, StoryObj } from "@storybook/react-vite";
import { deckPans, PanIcon, type PanName } from "./PanIcon";

const meta = { component: PanIcon, args: { name: "shokupan", size: 96 } } satisfies Meta<
  typeof PanIcon
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Gallery: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, maxWidth: 640 }}>
      {[...Object.keys(deckPans), "koge", "panya", "tong"].map((n) => (
        <figure key={n} style={{ margin: 0, textAlign: "center" }}>
          <PanIcon name={n as PanName} size={88} decorative />
          <figcaption>{n}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
