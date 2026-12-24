# MemoryToast
CSV から取り込んで使う、HTML 1ファイルの単語帳ツール（Windows / Edge・Chrome 向け）。

## 使い方
1. `app/dist/index.html` を Microsoft Edge か Google Chrome で開く
2. 初回はデータの保存フォルダを選ぶ（おすすめ: `%TEMP%` に `MemoryToast` フォルダを作って選ぶ）
3. 単語帳を作り、CSV（1列目＝表面、2列目＝裏面）をドロップして学習

## 開発
```
cd app
npm install
npm run storybook   # UI部品カタログ http://localhost:6006
npm run build       # app/dist/index.html（単体HTML）を作る
```
パンのイラスト: [いらすとや](https://www.irasutoya.com/)

## セットアップ（clone後に1回・Windows/Mac/Linux共通）
```
git config core.hooksPath .githooks
```
push 時に `scripts/test.sh`（lint・フォーマット確認 → 単体テスト）が自動実行されます。CI でも同じものが実行されます。

## 構成
| パス | 内容 |
| ---- | ---- |
| `.claude/rules/` | Claude Code が守るルール |
| `.claude/commands/` | カスタムコマンド（`/feature` `/fix` `/review`） |
| `.claude/settings.json` | Claude Code の許可・禁止設定 |
| `app/` | 単語帳ツール本体（React + Vite + Storybook） |
| `scripts/test.sh` | 品質チェックの入口（末尾の「実行対象」を編集して使う） |
| `docs/` | 要件・設計・図・ADR |
| `.env.example` | 環境変数のひな型 |
