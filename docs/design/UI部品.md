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

## 画面遷移と処理（`app/src/App.tsx`）
1. 起動: 覚えている保存フォルダがあり、許可済みなら読み込む。無ければ FolderPrompt
2. 単語帳一覧 → 単語帳を選ぶ / 新しく作る（作るとそのまま詳細画面へ）
3. 詳細（`DeckScreen.tsx`）: CSV 登録 → 重複があれば DuplicateDialog → カード一覧に反映
4. 学習（`StudySession.tsx`）: 開始時に枚数・絞り方に従って出題カードを選びシャッフル（`buildQueue`）→ めくる → 分かった / 分からなかった
5. 結果 → もう一度（並び直して再出題） / 単語帳に戻る

## 保存（`app/src/storage.ts`）
- 保存フォルダに `ankipan.json` を1つ置く（単語帳・カード・正答率・単語帳ごとのモード設定）。
- 変更のたびに書き込む。書き込みは一時ファイル経由なので、途中で失敗しても元のファイルは壊れない。
- ファイルが壊れていて読めないときは、上書きしないよう保存を止めてエラーを表示する。
- 「保存フォルダを変更」で `ankipan.json` の無いフォルダを選ぶと、今のデータをそこへ移す。ある場合はそれを読み込む。
- フォルダ保存に非対応のブラウザ（iPhone・Safari・Firefox）では、フォルダ選択を出さずに IndexedDB（ブラウザ内の保存領域）に同じ JSON を保存する。
- ホーム画面の「書き出す」で今のデータを JSON ファイルにダウンロードし、「読み込む」で書き出したファイル（または `ankipan.json`）を読み、確認のうえ今のデータと置き換える。読めないファイルなら何も変えない。

## CSV 取り込みのルール（`app/src/lib.ts`）
- 文字コード: UTF-8 として読めなければ Shift_JIS。
- 1行目が「表面,裏面」「front,back」などの見出しなら読み飛ばす。
- 表面・裏面のどちらかが空の行は読み飛ばし、件数を表示する。
- 表面も裏面も同じカードが既にあれば、確認せずに読み飛ばす。
- 表面が同じで裏面が違うときだけ確認する。「新しい方にする」は⭐と正答率を引き継ぎ、裏面だけ差し替える。
- 5MB を超えるファイルは読み込まない。

## カード一覧（`CardTable`）
- ⭐のみ・キーワードで絞り込める。キーワードは表面・裏面の部分一致で、大文字小文字・全角半角を区別しない（`matchesQuery`）。
- 一覧は枠の中でスクロールし（最大で画面の高さの6割）、見出し行は上に固定する。

## 正答率
- カードごとに「分かった回数 / 回答回数」。単語帳の正答率は全カードの合計から出す。
- 制限時間ありのときは、時間切れでカードが自動でめくれ、「分からなかった」扱いになる（AnswerButtons が「次へ」だけを出し、押した時点で記録する）。
