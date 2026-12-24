# Template-ClaudeCode
ClaudeCode x Gitの開発環境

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
| `scripts/test.sh` | 品質チェックの入口（末尾の「実行対象」を編集して使う） |
| `docs/` | 要件・設計・図・ADR |
| `.env.example` | 環境変数のひな型 |
