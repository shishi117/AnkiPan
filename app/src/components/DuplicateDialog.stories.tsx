import type { Meta, StoryObj } from "@storybook/react-vite";
import { DuplicateDialog } from "./DuplicateDialog";

const meta = {
  component: DuplicateDialog,
  args: {
    open: true,
    duplicates: [
      {
        existingId: "1",
        front: "apple",
        existingBack: "りんご",
        incomingBack: "リンゴ（果物）",
        incomingTags: ["名詞"],
      },
      {
        existingId: "2",
        front: "ephemeral",
        existingBack: "はかない",
        incomingBack: "つかの間の・短命の",
        incomingTags: [],
      },
      {
        existingId: "3",
        front: "ubiquitous",
        existingBack: "どこにでもある",
        incomingBack: "遍在する",
        incomingTags: [],
      },
    ],
  },
} satisfies Meta<typeof DuplicateDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Saving: Story = { args: { saving: true } };
export const Single: Story = {
  args: {
    duplicates: [
      {
        existingId: "1",
        front: "apple",
        existingBack: "りんご",
        incomingBack: "林檎",
        incomingTags: [],
      },
    ],
  },
};
