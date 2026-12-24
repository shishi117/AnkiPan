import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// 画像・CSS・JS をすべて dist/index.html 1ファイルに埋め込む
export default defineConfig({
  plugins: [react(), viteSingleFile()],
});
