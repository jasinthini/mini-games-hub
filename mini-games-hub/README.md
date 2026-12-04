# Mini Games Hub

A small React app with four games on one page:

| Game | What it shows |
|------|---------------|
| Rock Paper Scissors | state, game logic, keyboard shortcuts |
| Color Palette Generator | random HSL colors, lock colors, Clipboard API, space key |
| Sound Pad | Web Audio API drum synth (no audio files), keyboard + pointer events |
| Snake | canvas drawing, game loop, collision checks, high score in localStorage |

**Tech stack:** React 18, Vite, Tailwind CSS v4, React Router (HashRouter)

## Run locally

```bash
npm install
npm run dev
```

Open the link Vite prints (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Deploy (free)

**Vercel:** push to GitHub, then "Add New Project", pick the repo, keep the defaults, Deploy.
**Netlify:** build command `npm run build`, publish directory `dist`.

The app uses HashRouter, so no redirect rules are needed on either host.

## Push to GitHub

```bash
git init
git add .
git commit -m "Add Mini Games Hub"
git branch -M main
git remote add origin https://github.com/<your-username>/mini-games-hub.git
git push -u origin main
```

## Project structure

```
src/
  main.jsx            entry point
  App.jsx             routes
  games.js            list of games (title, path, color, component)
  index.css           Tailwind + theme colors
  pages/Home.jsx      hub page with 4 cards
  components/GameShell.jsx   header + back button for each game
  games/
    RockPaperScissors.jsx
    ColorPalette.jsx
    SoundPad.jsx
    Snake.jsx
```

## Add your screenshots

Put screenshots of each game in a `screenshots/` folder and link them here before you share the repo.
