#!/bin/sh
# 品質チェック（lint・フォーマット確認 → 単体テスト）の入口。pre-push と CI から呼ばれる。
# 手動実行も可: sh scripts/test.sh
# テストが0件なら成功扱い。プロジェクトに合わせて末尾の「実行対象」を編集する。
set -e
cd "$(dirname "$0")/.."

# CI のときだけ実行する（GitHub Actions は CI=true を設定する）。ローカルは依存関係が入っている前提。
ci() { [ -z "$CI" ] || "$@"; }

# TypeScript+React（Biome + Vitest）: 引数=対象ディレクトリ
run_ts() { (cd "$1" && ci npm ci && npx @biomejs/biome check . && npx vitest run --passWithNoTests); }

# Python（ruff + pytest）: 依存関係は requirements.txt に書く（ruff・pytest を含める）
# pytest の終了コード5（テスト0件）は成功扱い
run_py() { (cd "$1" && ci pip install -q -r requirements.txt && ruff check . && ruff format --check . && { pytest || [ $? -eq 5 ]; }); }

# Flutter（dart format + flutter analyze + flutter test）: test/ が無ければテストはスキップ
run_flutter() { (cd "$1" && dart format --output=none --set-exit-if-changed . && flutter analyze && { [ ! -d test ] || flutter test; }); }

# ===== 実行対象（使う行のコメントを外す。言語混在なら複数行）=====
run_ts app
# run_py backend
# run_flutter app
