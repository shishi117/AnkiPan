import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  // 単体HTML化はアプリ本体のビルド専用。Storybook では外す
  viteFinal: (c) => ({
    ...c,
    plugins: c.plugins?.flat().filter((p) => !(p && "name" in p && p.name === "vite:singlefile")),
  }),
};
export default config;
