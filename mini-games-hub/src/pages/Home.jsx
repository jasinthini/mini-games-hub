import { Link } from "react-router-dom";
import { GAMES } from "../games.js";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-10 sm:py-16">
      <header className="mb-10 sm:mb-14">
        <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">
          Mini Games Hub
        </h1>
        <p className="mt-4 max-w-md text-lg text-white/70">
          Four small games built with React. Pick one and play.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        {GAMES.map((game) => (
          <Link
            key={game.id}
            to={game.path}
            className={`flex min-h-52 flex-col justify-between rounded-3xl p-6 text-ink transition-transform hover:-translate-y-1 ${game.bg}`}
          >
            <span className="text-6xl" aria-hidden="true">
              {game.icon}
            </span>
            <div>
              <h2 className="text-2xl font-extrabold">{game.title}</h2>
              <p className="mt-1 text-base font-medium opacity-80">{game.blurb}</p>
            </div>
          </Link>
        ))}
      </div>

      <footer className="mt-auto pt-12 text-sm text-white/50">
        Built with React, Vite and Tailwind CSS.
      </footer>
    </div>
  );
}
