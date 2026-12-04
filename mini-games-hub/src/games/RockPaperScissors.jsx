import { useEffect, useRef, useState } from "react";

const CHOICES = [
  { id: "rock", emoji: "✊", label: "Rock", key: "r" },
  { id: "paper", emoji: "✋", label: "Paper", key: "p" },
  { id: "scissors", emoji: "✌️", label: "Scissors", key: "s" },
];

const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const emojiOf = (id) => CHOICES.find((c) => c.id === id).emoji;

function getResult(you, cpu) {
  if (you === cpu) return "draw";
  return BEATS[you] === cpu ? "win" : "lose";
}

const MESSAGES = {
  win: "You win this round!",
  lose: "Computer wins this round.",
  draw: "It's a draw.",
};

export default function RockPaperScissors() {
  const [score, setScore] = useState({ you: 0, cpu: 0, draw: 0 });
  const [round, setRound] = useState(null);
  const [thinking, setThinking] = useState(false);
  const timer = useRef(null);
  const busy = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (youId) => {
    if (busy.current) return;
    busy.current = true;
    setThinking(true);
    setRound({ you: youId, cpu: null, result: null });

    timer.current = setTimeout(() => {
      const cpuId = CHOICES[Math.floor(Math.random() * 3)].id;
      const result = getResult(youId, cpuId);
      setRound({ you: youId, cpu: cpuId, result });
      setScore((s) => ({
        you: s.you + (result === "win" ? 1 : 0),
        cpu: s.cpu + (result === "lose" ? 1 : 0),
        draw: s.draw + (result === "draw" ? 1 : 0),
      }));
      setThinking(false);
      busy.current = false;
    }, 700);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const choice = CHOICES.find((c) => c.key === e.key.toLowerCase());
      if (choice) play(choice.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const reset = () => {
    clearTimeout(timer.current);
    busy.current = false;
    setThinking(false);
    setRound(null);
    setScore({ you: 0, cpu: 0, draw: 0 });
  };

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-8">
      <div className="grid w-full grid-cols-3 gap-3 text-center">
        <ScoreBox label="You" value={score.you} color="bg-rose" />
        <ScoreBox label="Draws" value={score.draw} color="bg-white/15" light />
        <ScoreBox label="Computer" value={score.cpu} color="bg-sky" />
      </div>

      <div className="flex w-full items-center justify-around rounded-3xl bg-panel px-4 py-8">
        <Hand label="You" emoji={round ? emojiOf(round.you) : "❔"} shaking={thinking} />
        <span className="text-2xl font-extrabold text-white/40">vs</span>
        <Hand
          label="Computer"
          emoji={round && round.cpu ? emojiOf(round.cpu) : "❔"}
          shaking={thinking}
          flip
        />
      </div>

      <p className="min-h-8 text-2xl font-extrabold" aria-live="polite">
        {thinking ? "Rock, paper, scissors..." : round?.result ? MESSAGES[round.result] : "Choose your move"}
      </p>

      <div className="grid w-full grid-cols-3 gap-3">
        {CHOICES.map((c) => (
          <button
            key={c.id}
            onClick={(e) => {
              play(c.id);
              e.currentTarget.blur();
            }}
            disabled={thinking}
            className="flex flex-col items-center gap-1 rounded-2xl bg-rose py-4 text-ink transition-transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <span className="text-5xl">{c.emoji}</span>
            <span className="font-bold">{c.label}</span>
            <span className="text-xs font-semibold opacity-70">key {c.key.toUpperCase()}</span>
          </button>
        ))}
      </div>

      <button
        onClick={reset}
        className="rounded-full border-2 border-white/30 px-5 py-2 font-semibold hover:bg-white/10"
      >
        Reset score
      </button>
    </div>
  );
}

function ScoreBox({ label, value, color, light }) {
  return (
    <div className={`rounded-2xl py-3 ${color} ${light ? "text-white" : "text-ink"}`}>
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-4xl font-extrabold">{value}</div>
    </div>
  );
}

function Hand({ label, emoji, shaking, flip }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`text-7xl sm:text-8xl ${shaking ? "shake" : ""}`}
        style={flip ? { transform: shaking ? undefined : "scaleX(-1)" } : undefined}
      >
        {shaking ? "✊" : emoji}
      </div>
      <span className="text-sm font-semibold text-white/70">{label}</span>
    </div>
  );
}
