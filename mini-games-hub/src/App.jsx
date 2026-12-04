import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import GameShell from "./components/GameShell.jsx";
import { GAMES } from "./games.js";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {GAMES.map((game) => (
          <Route
            key={game.id}
            path={game.path}
            element={
              <GameShell game={game}>
                <game.component />
              </GameShell>
            }
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
