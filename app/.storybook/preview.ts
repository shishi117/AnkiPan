import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    // a11y 違反をテスト結果でエラーとして扱う
    a11y: { test: "error" },
  },
};
export default preview;
