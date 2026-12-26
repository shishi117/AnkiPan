# MemoryToast
CSV から取り込んで使う、HTML 1ファイルの単語帳ツール（Windows・Mac・iPhone 向け）。

## 使い方
### パソコン（Windows / Mac の Edge・Chrome）
1. `app/dist/index.html`（または公開 URL）を Microsoft Edge か Google Chrome で開く
2. 初回はデータの保存フォルダを選ぶ（おすすめ: 「ドキュメント」に `MemoryToast` フォルダを作って選ぶ）
3. 単語帳を作り、CSV（1列目＝表面、2列目＝裏面、3列目＝タグ（省略可・複数は「;」区切り））をドロップして学習
4. 学習前にタグを選ぶと、そのタグのカードだけで学習できる（「どれかが付いた」「すべて付いた」を切り替え）

### CSV を作る・書き出す
- 画面上部の「AI用プロンプト」で、生成AI（ChatGPT・Claude など）に CSV を作ってもらうための文章を表示・コピーできる
- 単語帳の画面の「CSVで書き出す」で、読み込みと同じ形（表面,裏面,タグ）の CSV を保存できる（⭐・正答率は含まない。残したいときは一覧画面の「書き出す」）

### iPhone（Safari）・その他のブラウザ
1. 公開 URL（GitHub Pages）を Safari で開き、共有ボタン →「ホーム画面に追加」
2. データはブラウザの中に保存される（Safari は長期間開かないと消すことがあるため、ときどき「書き出す」で控えを取る）

### 端末の間でデータを移す
- 移す元で「書き出す」→ できたファイルを iCloud Drive などで渡す → 移す先で「読み込む」（移す先のデータは置き換わる）
- パソコンの保存フォルダを iCloud Drive の中にしておくと、iPhone の「読み込む」でその `ankipan.json` を直接選べる

### 公開（GitHub Pages）
- `main` に push すると `.github/workflows/pages.yml` がビルドして公開する
- 初回のみ: リポジトリの Settings → Pages → Source を「GitHub Actions」にする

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
