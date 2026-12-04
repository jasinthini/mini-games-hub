import { useCallback, useEffect, useRef, useState } from "react";

const SIZE = 20; // 20 x 20 grid
const CELL = 24; // pixels per cell
const START = { x: 10, y: 10 };
const STORAGE_KEY = "mini-games-hub:snake-high-score";

const KEY_DIRS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

function loadHighScore() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    /* storage unavailable, ignore */
  }
}

function placeFood(snake) {
  while (true) {
    const food = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
    if (!snake.some((s) => s.x === food.x && s.y === food.y)) return food;
  }
}

function newGame() {
  const snake = [START, { x: START.x - 1, y: START.y }, { x: START.x - 2, y: START.y }];
  return { snake, dir: { x: 1, y: 0 }, nextDir: { x: 1, y: 0 }, food: placeFood(snake), score: 0 };
}

export default function Snake() {
  const canvasRef = useRef(null);
  const game = useRef(newGame());
  const [status, setStatus] = useState("idle"); // idle | playing | paused | over
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(loadHighScore);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { snake, food } = game.current;

    ctx.fillStyle = "#221f55";
    ctx.fillRect(0, 0, SIZE * CELL, SIZE * CELL);

    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < SIZE; y++) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }

    ctx.fillStyle = "#ff5d8f";
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? "#b6ffd9" : "#3ddc97";
      ctx.beginPath();
      ctx.roundRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, 6);
      ctx.fill();
    });
  }, []);

  const step = useCallback(() => {
    const g = game.current;
    g.dir = g.nextDir;
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
    const ate = head.x === g.food.x && head.y === g.food.y;
    const body = ate ? g.snake : g.snake.slice(0, -1);

    const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
    const hitSelf = body.some((s) => s.x === head.x && s.y === head.y);

    if (hitWall || hitSelf) {
      setStatus("over");
      setHighScore((prev) => {
        if (g.score > prev) {
          saveHighScore(g.score);
          return g.score;
        }
        return prev;
      });
      return;
    }

    g.snake = [head, ...g.snake];
    if (ate) {
      g.score += 1;
      g.food = placeFood(g.snake);
      setScore(g.score);
    } else {
      g.snake.pop();
    }
    draw();
  }, [draw]);

  // game loop: gets faster as the score grows
  useEffect(() => {
    if (status !== "playing") return;
    let id;
    const loop = () => {
      step();
      id = setTimeout(loop, Math.max(65, 140 - game.current.score * 3));
    };
    id = setTimeout(loop, 140);
    return () => clearTimeout(id);
  }, [status, step]);

  useEffect(() => {
    draw();
  }, [draw, status]);

  const start = () => {
    game.current = newGame();
    setScore(0);
    setStatus("playing");
  };

  const turn = useCallback(
    (dir) => {
      if (status === "idle" || status === "over") start();
      const g = game.current;
      if (g.dir.x + dir.x === 0 && g.dir.y + dir.y === 0) return; // no U-turns
      g.nextDir = dir;
    },
    [status]
  );

  const togglePause = useCallback(() => {
    if (status === "playing") setStatus("paused");
    else if (status === "paused") setStatus("playing");
    else start();
  }, [status]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePause();
        return;
      }
      const dir = KEY_DIRS[e.key] || KEY_DIRS[e.key.toLowerCase?.()];
      if (dir) {
        e.preventDefault();
        turn(dir);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn, togglePause]);

  const overlay =
    status === "idle"
      ? { title: "Ready?", hint: "Press an arrow key or Start" }
      : status === "paused"
      ? { title: "Paused", hint: "Press space to continue" }
      : status === "over"
      ? { title: "Game over", hint: `You scored ${score}. Press space to play again` }
      : null;

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-5">
      <div className="grid w-full grid-cols-2 gap-3 text-center">
        <div className="rounded-2xl bg-mint py-2 text-ink">
          <div className="text-sm font-semibold">Score</div>
          <div className="text-3xl font-extrabold">{score}</div>
        </div>
        <div className="rounded-2xl bg-white/15 py-2">
          <div className="text-sm font-semibold">Best</div>
          <div className="text-3xl font-extrabold">{highScore}</div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-3xl">
        <canvas
          ref={canvasRef}
          width={SIZE * CELL}
          height={SIZE * CELL}
          className="block h-auto w-full"
        />
        {overlay && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/70 p-4 text-center">
            <p className="text-4xl font-extrabold">{overlay.title}</p>
            <p className="text-white/80">{overlay.hint}</p>
            <button
              onClick={(e) => {
                togglePause();
                e.currentTarget.blur();
              }}
              className="rounded-full bg-mint px-6 py-2 font-extrabold text-ink hover:brightness-110"
            >
              {status === "paused" ? "Resume" : status === "over" ? "Play again" : "Start"}
            </button>
          </div>
        )}
      </div>

      <p className="hidden text-sm text-white/60 md:block">
        Arrow keys or W A S D to move. Space to pause.
      </p>

      {/* on-screen controls for phones */}
      <div className="grid grid-cols-3 gap-2 md:hidden">
        <span />
        <DPad label="Up" onPress={() => turn(KEY_DIRS.ArrowUp)} />
        <span />
        <DPad label="Left" onPress={() => turn(KEY_DIRS.ArrowLeft)} />
        <DPad label="Down" onPress={() => turn(KEY_DIRS.ArrowDown)} />
        <DPad label="Right" onPress={() => turn(KEY_DIRS.ArrowRight)} />
      </div>
    </div>
  );
}

function DPad({ label, onPress }) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      className="h-14 w-16 rounded-xl bg-white/15 text-sm font-bold active:bg-white/30"
    >
      {label}
    </button>
  );
}
