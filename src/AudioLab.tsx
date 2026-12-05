import { useEffect, useRef, useState } from "react";
export default function AudioLab({
  shot,
}: {
  shot?: import("react").ReactNode;
}) {
  const [active, setActive] = useState(false),
    [quiet, setQuiet] = useState(false),
    [error, setError] = useState(""),
    [width, setWidth] = useState(65);
  const ctx = useRef<AudioContext | null>(null),
    gain = useRef<GainNode | null>(null),
    spread = useRef<GainNode | null>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(
    () => () => {
      void ctx.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (ctx.current && gain.current)
      gain.current.gain.setTargetAtTime(
        quiet ? 0.01 : 0.085,
        ctx.current.currentTime,
        0.12,
      );
  }, [quiet]);
  useEffect(() => {
    if (ctx.current && spread.current)
      spread.current.gain.setTargetAtTime(
        width / 100,
        ctx.current.currentTime,
        0.08,
      );
  }, [width]);
  async function toggle() {
    if (active) {
      await ctx.current?.suspend();
      setActive(false);
      return;
    }
    try {
      if (!ctx.current) {
        const a = new AudioContext();
        ctx.current = a;
        const p = a.createStereoPanner();
        p.connect(a.destination);
        const lfo = a.createOscillator(),
          depth = a.createGain();
        lfo.frequency.value = 0.14;
        depth.gain.value = width / 100;
        lfo.connect(depth);
        depth.connect(p.pan);
        lfo.start();
        spread.current = depth;
        const buffer = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
          samples = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < samples.length; i++) {
          last = (last + 0.11 * (Math.random() * 2 - 1)) / 1.1;
          samples[i] = last;
        }
        const noise = a.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const g = a.createGain();
        g.gain.value = quiet ? 0.01 : 0.085;
        gain.current = g;
        noise.connect(g);
        g.connect(p);
        noise.start();
        for (const freq of [146.83, 220, 293.66]) {
          const osc = a.createOscillator(),
            level = a.createGain();
          osc.frequency.value = freq;
          level.gain.value = 0.014;
          osc.connect(level);
          level.connect(p);
          osc.start();
        }
      }
      await ctx.current.resume();
      setActive(true);
    } catch {
      setError("Audio is unavailable in this browser.");
    }
  }
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let raf = 0,
      visible = true;
    const draw = (time: number) => {
      const w = c.clientWidth,
        h = c.clientHeight;
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      g.clearRect(0, 0, w, h);
      const t = reduce ? 0 : time * 0.0003;

      for (let j = 0; j < 42; j++) {
        g.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = i / 120,
            z = j / 42,
            envelope = Math.sin(x * Math.PI) ** 1.2;
          const amp = (quiet ? 0.13 : 0.22) * (width / 150 + 0.6);
          const depth = z - 0.5,
            perspective = 3.6 / (3.6 - depth * 0.7),
            projectedX = (0.5 + (x - 0.5) * perspective) * w;
          const wave =
            amp *
            envelope *
            Math.sin(x * 10 + z * 4 + t * (active ? 4 : 1)) *
            Math.cos(x * 3 - z * 3);
          const y = h * (0.5 + (depth * 0.5 + wave) * perspective);
          if (i === 0) g.moveTo(projectedX, y);
          else g.lineTo(projectedX, y);
        }
        g.strokeStyle = `rgba(47,212,225,${0.18 + j / 90})`;
        g.lineWidth = 0.85;
        g.stroke();
        if (j % 3 === 0) {
          const x = ((j * 0.177 + t * 0.028) % 1) * w;
          g.fillStyle = "#9ef2f0";
          g.fillRect(x, h * (0.2 + ((j * 0.123) % 0.65)), 1.3, 1.3);
        }
      }
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) draw(performance.now());
    });
    obs.observe(c);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [active, quiet, width]);
  return (
    <section id="sound" className="audio section">
      <div>
        <p className="eyebrow">Spatial audio</p>
        <h2>Room to listen.</h2>
        <p>
          A stereo field that moves around you. Put on headphones and adjust the
          width of the soundstage.
        </p>
        <button className="pill" onClick={toggle} aria-pressed={active}>
          {active ? "Pause audio" : "Play audio"}
        </button>
        {error && <p role="status">{error}</p>}
      </div>
      {shot}
      <div className="audio-panel">
        <canvas ref={canvas} aria-label="Spatial sound wave visualization" />
        <label>
          Spatial width{" "}
          <input
            type="range"
            min="0"
            max="100"
            value={width}
            onChange={(e) => setWidth(+e.target.value)}
          />
          {width}%
        </label>
        <button
          className="switch"
          aria-pressed={quiet}
          onClick={() => setQuiet(!quiet)}
        >
          Noise cancellation <b>{quiet ? "On" : "Off"}</b>
        </button>
      </div>
    </section>
  );
}
