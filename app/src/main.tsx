import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppHeader } from "./components/AppHeader";
import { DeckGrid } from "./components/DeckGrid";
import { sampleDecks } from "./sampleData";
import "./styles.css";

// ponytail: 現段階は部品確認用の見本表示。画面遷移・保存処理は次の段階でつなぐ
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <AppHeader />
      <main className="screen">
        <h1 className="screen__title">単語帳</h1>
        <DeckGrid decks={sampleDecks} />
      </main>
    </StrictMode>,
  );
