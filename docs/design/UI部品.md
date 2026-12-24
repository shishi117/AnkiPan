# UI 部品一覧

部品は `app/src/components/`、カタログは隣の `*.stories.tsx`。画面イメージは `app/src/Screens.stories.tsx`。

- 確認: `cd app && npm run storybook`（http://localhost:6006）
- 単体HTML: `cd app && npm run build` → `app/dist/index.html`

## 配色（`app/src/styles.css` の `:root`）
| 名前 | 色 | 用途 |
| ---- | ---- | ---- |
| crumb | #fff8ec | 背景（パンの生地） |
| crust | #8a5a2b | 主ボタン・強調（パンの耳） |
| golden | #d99a4e | 焼き色・枠 |
| butter | #f2b630 | ⭐ |
| good | #3f7d3a | 分かった |
| bad | #b8432f | 分からなかった・エラー |

正答率は「焼き加減」で表す: 50%未満＝生焼け / 80%未満＝きつね色 / 80%以上＝こんがり。

## 画面と部品
| 画面 | 部品 |
| ---- | ---- |
| 初回起動 | FolderPrompt（初回 / 再接続 / 非対応ブラウザ） |
| 単語帳一覧 | AppHeader, DeckGrid, DeckCard, DeckForm（名前とパンのアイコン） |
| 単語帳の詳細 | StudySettingsPanel, CsvDropZone, DuplicateDialog, CardTable |
| 学習 | StudyProgress, TimerBar, FlashCard, StarToggle, AnswerButtons |
| 結果 | ResultSummary |
| 共通 | Button, Segmented（切り替えスイッチ）, AccuracyMeter, StatusView（読み込み中・エラー・データなし）, PanIcon |

## 操作
- カード: クリック / Enter / Space でめくる。⭐はカードとは別のボタン
- 切り替えスイッチ: 中身はラジオボタンなので矢印キーで選べる
- 重複確認: モーダル（他の操作を止めて表示する窓）。Esc で読み込みをやめる
