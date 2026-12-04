import { Link } from "react-router-dom";

export default function GameShell({ game, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-4 px-5 py-4">
        <Link
          to="/"
          className="rounded-full border-2 border-white/30 px-4 py-1.5 text-sm font-semibold hover:bg-white/10"
        >
          Back to hub
        </Link>
        <h1 className="text-lg font-bold sm:text-xl">{game.title}</h1>
        <span className={`ml-auto h-3 w-12 rounded-full ${game.bg}`} aria-hidden="true" />
      </header>
      <main className="flex flex-1 flex-col items-center px-4 pb-10 pt-2">{children}</main>
    </div>
  );
}
