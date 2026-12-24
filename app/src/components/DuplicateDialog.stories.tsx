import type { Meta, StoryObj } from "@storybook/react-vite";
import { DuplicateDialog } from "./DuplicateDialog";

const meta = {
  component: DuplicateDialog,
  args: {
    open: true,
    duplicates: [
      { front: "apple", existingBack: "りんご", incomingBack: "リンゴ（果物）" },
      { front: "ephemeral", existingBack: "はかない", incomingBack: "つかの間の・短命の" },
      { front: "ubiquitous", existingBack: "どこにでもある", incomingBack: "遍在する" },
    ],
  },
} satisfies Meta<typeof DuplicateDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Saving: Story = { args: { saving: true } };
export const Single: Story = {
  args: { duplicates: [{ front: "apple", existingBack: "りんご", incomingBack: "林檎" }] },
};
