// 部品を組み合わせた画面イメージ（画面遷移: 一覧 → 単語帳 → 学習 → 結果）
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { AnswerButtons } from "./components/AnswerButtons";
import { AppHeader } from "./components/AppHeader";
import { Button } from "./components/Button";
import { CardTable } from "./components/CardTable";
import { CsvDropZone } from "./components/CsvDropZone";
import { DeckGrid } from "./components/DeckGrid";
import { FlashCard } from "./components/FlashCard";
import { FolderPrompt } from "./components/FolderPrompt";
import { ResultSummary } from "./components/ResultSummary";
import { StudyProgress } from "./components/StudyProgress";
import { StudySettingsPanel } from "./components/StudySettingsPanel";
import { TimerBar } from "./components/TimerBar";
import { defaultSettings } from "./lib";
import { sampleCards, sampleDecks } from "./sampleData";
import type { StudySettings } from "./types";

const meta = { title: "Screens", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstLaunch: Story = {
  render: () => (
    <main className="screen screen--center">
      <FolderPrompt mode="first" />
    </main>
  ),
};

const homeActions = (
  <>
    <Button variant="ghost">AI用プロンプト</Button>
    <Button variant="ghost">書き出す</Button>
    <Button variant="ghost">読み込む</Button>
  </>
);

export const Home: Story = {
  render: () => (
    <>
      <AppHeader actions={homeActions} />
      <main className="screen">
        <h1 className="screen__title">単語帳</h1>
        <DeckGrid decks={sampleDecks} />
      </main>
    </>
  ),
};

/** iPhone など、フォルダ保存に非対応のブラウザ（ブラウザ内に保存） */
export const HomeBrowserStorage: Story = {
  globals: { viewport: { value: "mobile1" } },
  render: () => (
    <>
      <AppHeader actions={homeActions} />
      <main className="screen">
        <h1 className="screen__title">単語帳</h1>
        <p className="tip">
          データはこのブラウザの中に保存しています。Safari
          は長い間開かないとデータを消すことがあるため、共有ボタンから「ホーム画面に追加」して使い、ときどき「書き出す」で控えを取ってください。
        </p>
        <DeckGrid decks={sampleDecks} />
      </main>
    </>
  ),
};

export const DeckDetail: Story = {
  render: () => {
    const [s, setS] = useState<StudySettings>(defaultSettings);
    const [only, setOnly] = useState(false);
    const [query, setQuery] = useState("");
    return (
      <>
        <AppHeader
          title={sampleDecks[0].name}
          onBack={() => {}}
          actions={
            <>
              <Button variant="ghost">AI用プロンプト</Button>
              <Button variant="ghost">CSVで書き出す</Button>
              <Button variant="ghost">名前・アイコン</Button>
              <Button variant="ghost">削除</Button>
            </>
          }
        />
        <main className="screen screen--detail">
          <div className="stack">
            <StudySettingsPanel value={s} onChange={setS} cards={sampleCards} />
            <CsvDropZone />
          </div>
          <CardTable
            cards={sampleCards}
            starredOnly={only}
            onStarredOnlyChange={setOnly}
            query={query}
            onQueryChange={setQuery}
          />
        </main>
      </>
    );
  },
};

export const Study: Story = {
  render: () => {
    const [flipped, setFlipped] = useState(false);
    const [starred, setStarred] = useState(true);
    return (
      <>
        <AppHeader title={sampleDecks[0].name} onBack={() => {}} />
        <main className="screen screen--study">
          <StudyProgress current={2} total={5} known={1} />
          <TimerBar remaining={6} total={10} />
          <FlashCard
            question="ephemeral"
            answer="はかない・つかの間の"
            questionSide="表"
            flipped={flipped}
            onFlip={() => setFlipped(!flipped)}
            starred={starred}
            onToggleStar={() => setStarred(!starred)}
          />
          <AnswerButtons disabled={!flipped} onAnswer={() => setFlipped(false)} />
        </main>
      </>
    );
  },
};

export const Result: Story = {
  render: () => (
    <>
      <AppHeader title={sampleDecks[0].name} onBack={() => {}} />
      <main className="screen screen--center">
        <ResultSummary known={4} total={5} />
      </main>
    </>
  ),
};
