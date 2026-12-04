import { useCallback, useEffect, useRef, useState } from "react";

const COUNT = 5;

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

const rand = (min, max) => Math.random() * (max - min) + min;

function randomColor(baseHue, index) {
  const hue = (baseHue + index * 28 + rand(-18, 18) + 360) % 360;
  return hslToHex(hue, rand(45, 85), rand(32, 78));
}

function isLight(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

function freshPalette() {
  const base = rand(0, 360);
  return Array.from({ length: COUNT }, (_, i) => ({ hex: randomColor(base, i), locked: false }));
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

export default function ColorPalette() {
  const [colors, setColors] = useState(freshPalette);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1500);
  };

  const generate = useCallback(() => {
    const base = rand(0, 360);
    setColors((prev) => prev.map((c, i) => (c.locked ? c : { ...c, hex: randomColor(base, i) })));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [generate]);

  const toggleLock = (i) =>
    setColors((prev) => prev.map((c, idx) => (idx === i ? { ...c, locked: !c.locked } : c)));

  const copy = async (hex) => {
    await copyText(hex);
    showToast(`Copied ${hex}`);
  };

  const copyAll = async () => {
    await copyText(colors.map((c) => c.hex).join(", "));
    showToast("Copied all colors");
  };

  return (
    <div className="flex w-full max-w-5xl flex-1 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={(e) => {
            generate();
            e.currentTarget.blur();
          }}
          className="rounded-full bg-sky px-6 py-2.5 font-extrabold text-ink hover:brightness-110"
        >
          New palette
        </button>
        <button
          onClick={(e) => {
            copyAll();
            e.currentTarget.blur();
          }}
          className="rounded-full border-2 border-white/30 px-5 py-2 font-semibold hover:bg-white/10"
        >
          Copy all
        </button>
        <p className="text-sm text-white/60">Press space for a new palette. Lock a color to keep it.</p>
      </div>

      <div className="flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-3xl md:flex-row">
        {colors.map((c, i) => {
          const fg = isLight(c.hex) ? "#16143A" : "#FFFFFF";
          return (
            <div
              key={i}
              className="flex flex-1 items-center justify-between gap-2 px-5 py-4 transition-colors duration-300 md:flex-col md:justify-end md:py-8"
              style={{ background: c.hex, color: fg }}
            >
              <button
                onClick={(e) => {
                  copy(c.hex);
                  e.currentTarget.blur();
                }}
                title="Click to copy"
                className="rounded-xl px-3 py-1 text-2xl font-extrabold tracking-wide hover:bg-black/10"
                style={{ color: fg }}
              >
                {c.hex}
              </button>
              <button
                onClick={(e) => {
                  toggleLock(i);
                  e.currentTarget.blur();
                }}
                aria-pressed={c.locked}
                className="rounded-full border-2 px-4 py-1 text-sm font-bold"
                style={{
                  borderColor: fg,
                  color: c.locked ? (fg === "#FFFFFF" ? "#16143A" : "#FFFFFF") : fg,
                  background: c.locked ? fg : "transparent",
                }}
              >
                {c.locked ? "Locked" : "Lock"}
              </button>
            </div>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-2 font-bold text-ink shadow-lg transition-opacity ${
          toast ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
