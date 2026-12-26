import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { Button } from "./components/Button";
import { DeckForm } from "./components/DeckForm";
import { DeckGrid } from "./components/DeckGrid";
import { FolderPrompt } from "./components/FolderPrompt";
import { Modal } from "./components/Modal";
import { PromptDialog } from "./components/PromptDialog";
import { ResultSummary } from "./components/ResultSummary";
import { StatusView } from "./components/StatusView";
import { DeckScreen } from "./DeckScreen";
import { defaultSettings, emptyData, parseData, tagsOf, toCsv } from "./lib";
import { StudySession } from "./StudySession";
import {
  type Folder,
  hasPermission,
  persistBrowserData,
  pickFolder,
  readData,
  requestPermission,
  savedFolder,
  supported,
  writeData,
} from "./storage";
import type { AppData, Card, Deck } from "./types";

type Boot = "checking" | "first" | "reconnect" | "ready";
type Screen =
  | { name: "home" }
  | { name: "detail"; deckId: string }
  | { name: "study"; deckId: string; round: number }
  | { name: "result"; deckId: string; round: number; known: number; total: number };

const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));
const cancelled = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

/** 文字列をファイルとしてダウンロードさせる */
function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000); // iOS はクリック直後に解放するとダウンロードが失敗することがある
}

export function App() {
  const [boot, setBoot] = useState<Boot>("checking");
  const [dir, setDir] = useState<Folder>();
  const [data, setData] = useState<AppData>();
  const [loadError, setLoadError] = useState<string>();
  const [folderBusy, setFolderBusy] = useState(false);
  const [folderError, setFolderError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [form, setForm] = useState<"new" | "edit">();
  const [promptOpen, setPromptOpen] = useState(false);
  const loaded = useRef<AppData>(undefined);
  const writing = useRef(Promise.resolve());

  /** フォルダから読み込む。ファイルが無ければ fallback（新規なら空データ）を使う */
  const load = useCallback(async (d: Folder, fallback?: AppData) => {
    setLoadError(undefined);
    setData(undefined);
    try {
      const text = await readData(d);
      const v = text === null ? emptyData() : parseData(text);
      loaded.current = v;
      setData(text === null && fallback ? fallback : v); // fallback は新しいフォルダへ書き出される
    } catch (e) {
      setLoadError(messageOf(e)); // 壊れたファイルを上書きしないよう、data は空のまま（保存されない）
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (!supported()) {
        // iPhone・Safari などフォルダ保存に非対応のブラウザは、ブラウザ内に保存する
        setDir("browser");
        setBoot("ready");
        persistBrowserData();
        return load("browser");
      }
      const d = await savedFolder().catch(() => undefined);
      if (!d) return setBoot("first");
      setDir(d);
      if (await hasPermission(d)) {
        setBoot("ready");
        load(d);
      } else setBoot("reconnect");
    })();
  }, [load]);

  // 変更があるたびに保存する。書き込みは順番に1つずつ
  useEffect(() => {
    if (!dir || !data || data === loaded.current) return;
    const text = JSON.stringify(data, null, 1);
    writing.current = writing.current
      .then(() => writeData(dir, text))
      .then(
        () => setSaveError(undefined),
        (e) => setSaveError(messageOf(e)),
      );
  }, [data, dir]);

  const connect = async (get: () => Promise<Folder | undefined>) => {
    setFolderBusy(true);
    setFolderError(undefined);
    try {
      const d = await get();
      if (!d) return setFolderError("フォルダへのアクセスが許可されませんでした。");
      setDir(d);
      setBoot("ready");
      setScreen({ name: "home" });
      await load(d, data);
    } catch (e) {
      if (!cancelled(e)) setFolderError(messageOf(e));
    } finally {
      setFolderBusy(false);
    }
  };
  const reconnect = () =>
    connect(async () =>
      dir && dir !== "browser" && (await requestPermission(dir)) ? dir : undefined,
    );

  /** 今のデータをファイルに書き出す（別の端末へ移す・控えを取るため） */
  const exportData = () =>
    data &&
    download(
      `memorytoast-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 1),
      "application/json",
    );

  /** 書き出したファイルを読み込み、今のデータと置き換える。読めないファイルなら何も変えない */
  const importData = async (file: File) => {
    setFolderError(undefined);
    try {
      const v = parseData(await file.text());
      const cards = v.decks.reduce((n, d) => n + d.cards.length, 0);
      if (
        confirm(
          `「${file.name}」（単語帳 ${v.decks.length} 冊・カード ${cards} 枚）を読み込みます。\n今のデータは置き換わります。よろしいですか？`,
        )
      ) {
        setData(v);
        setScreen({ name: "home" });
      }
    } catch (e) {
      setFolderError(
        `読み込めませんでした：${e instanceof SyntaxError ? "ファイルの形式が正しくありません。" : messageOf(e)}`,
      );
    }
  };

  if (boot === "checking")
    return (
      <main className="screen screen--center">
        <StatusView kind="loading" title="準備中…" />
      </main>
    );
  if (boot !== "ready")
    return (
      <main className="screen screen--center">
        <FolderPrompt
          mode={boot}
          onPick={boot === "reconnect" ? reconnect : () => connect(pickFolder)}
          onPickOther={() => connect(pickFolder)}
          loading={folderBusy}
          error={folderError}
        />
      </main>
    );

  const update = (fn: (v: AppData) => AppData) => setData((v) => v && fn(v));
  const updateDeck = (id: string, fn: (d: Deck) => Deck) =>
    update((v) => ({ ...v, decks: v.decks.map((d) => (d.id === id ? fn(d) : d)) }));
  const updateCards = (id: string, fn: (c: Card[]) => Card[]) =>
    updateDeck(id, (d) => ({ ...d, cards: fn(d.cards) }));
  const updateCard = (deckId: string, cardId: string, fn: (c: Card) => Card) =>
    updateCards(deckId, (cards) => cards.map((c) => (c.id === cardId ? fn(c) : c)));

  const deck = "deckId" in screen ? data?.decks.find((d) => d.id === screen.deckId) : undefined;
  const home = () => setScreen({ name: "home" });
  const detail = () => deck && setScreen({ name: "detail", deckId: deck.id });

  /** 単語帳のカードを、読み込みと同じ形の CSV で書き出す。BOM 付き UTF-8 にして Excel でも文字化けしないようにする */
  const exportCsv = () =>
    deck &&
    download(
      `${deck.name.replace(/[\\/:*?"<>|]/g, "_")}.csv`,
      `\uFEFF${toCsv(deck.cards)}`,
      "text/csv",
    );
  const promptButton = (
    <Button variant="ghost" onClick={() => setPromptOpen(true)}>
      AI用プロンプト
    </Button>
  );

  const remove = () => {
    if (!deck || !confirm(`「${deck.name}」を削除しますか？カードと正答率も消えます。`)) return;
    update((v) => ({ ...v, decks: v.decks.filter((d) => d.id !== deck.id) }));
    home();
  };

  return (
    <>
      {deck ? (
        <AppHeader
          title={deck.name}
          onBack={screen.name === "detail" ? home : detail}
          actions={
            screen.name === "detail" && (
              <>
                {promptButton}
                <Button variant="ghost" onClick={exportCsv} disabled={!deck.cards.length}>
                  CSVで書き出す
                </Button>
                <Button variant="ghost" onClick={() => setForm("edit")}>
                  名前・アイコン
                </Button>
                <Button variant="ghost" onClick={remove}>
                  削除
                </Button>
              </>
            )
          }
        />
      ) : (
        <AppHeader
          actions={
            <>
              {promptButton}
              <Button variant="ghost" onClick={exportData} disabled={!data}>
                書き出す
              </Button>
              <label className="btn btn--ghost btn--md file-button">
                読み込む
                <input
                  type="file"
                  accept="application/json,.json"
                  className="visually-hidden"
                  disabled={!data}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = ""; // 同じファイルを続けて選んでも反応するように
                    if (f) importData(f);
                  }}
                />
              </label>
              {dir !== "browser" && (
                <Button variant="ghost" onClick={() => connect(pickFolder)} loading={folderBusy}>
                  保存フォルダを変更
                </Button>
              )}
            </>
          }
        />
      )}
      {(saveError || folderError) && (
        <div className="banner" role="alert">
          {saveError ? `保存できませんでした：${saveError}` : folderError}
          {saveError && (
            <Button variant="secondary" onClick={() => update((v) => ({ ...v }))}>
              もう一度保存
            </Button>
          )}
        </div>
      )}

      {screen.name === "home" || !deck || !data ? (
        <main className="screen">
          <h1 className="screen__title">単語帳</h1>
          {dir === "browser" && (
            <p className="tip">
              データはこのブラウザの中に保存しています。Safari
              は長い間開かないとデータを消すことがあるため、共有ボタンから「ホーム画面に追加」して使い、ときどき「書き出す」で控えを取ってください。
            </p>
          )}
          <DeckGrid
            decks={data?.decks ?? []}
            status={loadError ? "error" : data ? "ready" : "loading"}
            error={loadError}
            onRetry={() => dir && load(dir)}
            onOpen={(deckId) => setScreen({ name: "detail", deckId })}
            onCreate={() => setForm("new")}
          />
        </main>
      ) : screen.name === "detail" ? (
        <DeckScreen
          deck={deck}
          onSettingsChange={(settings) => updateDeck(deck.id, (d) => ({ ...d, settings }))}
          onCardsChange={(fn) => updateCards(deck.id, fn)}
          onStart={() => setScreen({ name: "study", deckId: deck.id, round: Date.now() })}
        />
      ) : screen.name === "study" ? (
        <main className="screen">
          <StudySession
            key={screen.round}
            deck={deck}
            onToggleStar={(id) => updateCard(deck.id, id, (c) => ({ ...c, starred: !c.starred }))}
            onAnswer={(id, ok) =>
              updateCard(deck.id, id, (c) => ({
                ...c,
                correct: c.correct + (ok ? 1 : 0),
                attempts: c.attempts + 1,
              }))
            }
            onFinish={(known, total) => setScreen({ ...screen, name: "result", known, total })}
          />
        </main>
      ) : (
        <main className="screen screen--center">
          <ResultSummary
            known={screen.known}
            total={screen.total}
            onBack={detail}
            onRetry={() => setScreen({ name: "study", deckId: deck.id, round: Date.now() })}
          />
        </main>
      )}

      <PromptDialog
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        tags={deck && screen.name === "detail" ? tagsOf(deck.cards) : undefined}
      />
      <Modal
        open={!!form}
        title={form === "edit" ? "単語帳の名前・アイコン" : "新しい単語帳"}
        onClose={() => setForm(undefined)}
      >
        <DeckForm
          initialName={form === "edit" ? deck?.name : ""}
          initialIcon={form === "edit" ? deck?.icon : undefined}
          onCancel={() => setForm(undefined)}
          onSubmit={({ name, icon }) => {
            if (form === "edit" && deck) updateDeck(deck.id, (d) => ({ ...d, name, icon }));
            else {
              const id = crypto.randomUUID();
              update((v) => ({
                ...v,
                decks: [...v.decks, { id, name, icon, cards: [], settings: defaultSettings }],
              }));
              setScreen({ name: "detail", deckId: id }); // 作ったらすぐ CSV を登録できる画面へ
            }
            setForm(undefined);
          }}
        />
      </Modal>
    </>
  );
}
