import RockPaperScissors from "./games/RockPaperScissors.jsx";
import ColorPalette from "./games/ColorPalette.jsx";
import SoundPad from "./games/SoundPad.jsx";
import Snake from "./games/Snake.jsx";

export const GAMES = [
  {
    id: "rps",
    path: "/rock-paper-scissors",
    title: "Rock Paper Scissors",
    blurb: "Beat the computer. Keys R, P and S work too.",
    icon: "✊",
    bg: "bg-rose",
    component: RockPaperScissors,
  },
  {
    id: "palette",
    path: "/color-palette",
    title: "Color Palette Generator",
    blurb: "Press space for a new palette. Click a color to copy it.",
    icon: "🎨",
    bg: "bg-sky",
    component: ColorPalette,
  },
  {
    id: "soundpad",
    path: "/sound-pad",
    title: "Sound Pad",
    blurb: "Eight drum pads you play with the mouse or the keyboard.",
    icon: "🥁",
    bg: "bg-sun",
    component: SoundPad,
  },
  {
    id: "snake",
    path: "/snake",
    title: "Snake",
    blurb: "Eat, grow, and don't hit the wall. Your best score is saved.",
    icon: "🐍",
    bg: "bg-mint",
    component: Snake,
  },
];
