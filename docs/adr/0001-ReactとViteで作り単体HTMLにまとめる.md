# 0001: React と Vite で作り、単体 HTML にまとめる

- 日付: 2026-12-24
- 状態: 採用

## 背景
配布は HTML 1ファイルにしたい。一方で UI 部品を Storybook で個別に確認したい。

## 決定
React + TypeScript + Vite で作り、`vite-plugin-singlefile` で JS・CSS・画像を `dist/index.html` に埋め込む。部品カタログは Storybook（`@storybook/react-vite`）。

## 理由
- 部品単位で作れて Storybook と相性がよい。
- 素の HTML/JS は依存が無いが、部品の再利用・状態ごとの確認がしにくい。

## 影響
- 編集にはビルドが必要（`npm run build`）。
- Storybook では singlefile プラグインを外している（`.storybook/main.ts`）。外さないとチャンクが消えて画面が真っ白になる。
