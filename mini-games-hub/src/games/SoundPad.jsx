import { useEffect, useRef, useState } from "react";

/* ---------- tiny drum synth (Web Audio API, no audio files needed) ---------- */

function makeNoise(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function noiseHit(ctx, out, t, noise, { type, freq, dur, vol }) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(out);
  src.start(t);
  src.stop(t + dur);
}

function tone(ctx, out, t, { type = "sine", from, to, dur, vol }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur * 0.5);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + dur);
}

const SOUNDS = {
  kick: (ctx, out, t) => tone(ctx, out, t, { from: 150, to: 40, dur: 0.4, vol: 1 }),
  snare: (ctx, out, t, noise) => {
    noiseHit(ctx, out, t, noise, { type: "highpass", freq: 1800, dur: 0.2, vol: 0.7 });
    tone(ctx, out, t, { type: "triangle", from: 220, to: 120, dur: 0.12, vol: 0.5 });
  },
  hihat: (ctx, out, t, noise) =>
    noiseHit(ctx, out, t, noise, { type: "highpass", freq: 7000, dur: 0.06, vol: 0.5 }),
  openhat: (ctx, out, t, noise) =>
    noiseHit(ctx, out, t, noise, { type: "highpass", freq: 6000, dur: 0.35, vol: 0.45 }),
  clap: (ctx, out, t, noise) => {
    [0, 0.012, 0.024].forEach((d) =>
      noiseHit(ctx, out, t + d, noise, { type: "bandpass", freq: 1500, dur: 0.03, vol: 0.8 })
    );
    noiseHit(ctx, out, t + 0.036, noise, { type: "bandpass", freq: 1500, dur: 0.18, vol: 0.6 });
  },
  tom: (ctx, out, t) => tone(ctx, out, t, { from: 240, to: 90, dur: 0.45, vol: 0.9 }),
  cowbell: (ctx, out, t) => {
    tone(ctx, out, t, { type: "square", from: 560, dur: 0.35, vol: 0.22 });
    tone(ctx, out, t, { type: "square", from: 845, dur: 0.35, vol: 0.22 });
  },
  bass: (ctx, out, t) => tone(ctx, out, t, { type: "sawtooth", from: 55, dur: 0.7, vol: 0.6 }),
};

const PADS = [
  { key: "q", name: "Kick", sound: "kick" },
  { key: "w", name: "Snare", sound: "snare" },
  { key: "e", name: "Hi-hat", sound: "hihat" },
  { key: "r", name: "Open hat", sound: "openhat" },
  { key: "a", name: "Clap", sound: "clap" },
  { key: "s", name: "Tom", sound: "tom" },
  { key: "d", name: "Cowbell", sound: "cowbell" },
  { key: "f", name: "Bass", sound: "bass" },
];

export default function SoundPad() {
  const [volume, setVolume] = useState(0.8);
  const [lit, setLit] = useState({});
  const audio = useRef({ ctx: null, master: null, noise: null });
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
    if (audio.current.master) audio.current.master.gain.value = volume;
  }, [volume]);

  useEffect(
    () => () => {
      audio.current.ctx?.close();
    },
    []
  );

  const ensureAudio = () => {
    const a = audio.current;
    if (!a.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      a.ctx = new Ctx();
      a.master = a.ctx.createGain();
      a.master.gain.value = volumeRef.current;
      a.master.connect(a.ctx.destination);
      a.noise = makeNoise(a.ctx);
    }
    if (a.ctx.state === "suspended") a.ctx.resume();
    return a;
  };

  const trigger = (index) => {
    const a = ensureAudio();
    SOUNDS[PADS[index].sound](a.ctx, a.master, a.ctx.currentTime, a.noise);
    setLit((l) => ({ ...l, [index]: true }));
    setTimeout(() => setLit((l) => ({ ...l, [index]: false })), 130);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const index = PADS.findIndex((p) => p.key === e.key.toLowerCase());
      if (index !== -1) trigger(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-8">
      <p className="text-center text-white/70">
        Tap a pad, or play with the keys Q W E R and A S D F.
      </p>

      <div className="grid w-full grid-cols-4 gap-3">
        {PADS.map((pad, i) => (
          <button
            key={pad.key}
            onPointerDown={(e) => {
              e.preventDefault();
              trigger(i);
            }}
            onClick={(e) => {
              if (e.detail === 0) trigger(i); // keyboard activation (Enter / Space)
            }}
            className={`flex aspect-square select-none flex-col items-center justify-center gap-1 rounded-2xl border-b-8 text-ink transition-all duration-75 ${
              lit[i]
                ? "translate-y-1.5 border-b-2 border-white bg-white"
                : "border-b-amber-600 bg-sun"
            }`}
          >
            <span className="text-2xl font-extrabold">{pad.key.toUpperCase()}</span>
            <span className="text-xs font-bold sm:text-sm">{pad.name}</span>
          </button>
        ))}
      </div>

      <label className="flex w-full max-w-xs items-center gap-3 font-semibold">
        Volume
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1 accent-yellow-300"
        />
      </label>
    </div>
  );
}
