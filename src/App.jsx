import { useState, useEffect, useRef } from "react";

const TRACKS = [
  { id: "kick", label: "Kick", emoji: "🥁", color: "#ff5d8f", hue: 340 },
  { id: "snare", label: "Snare", emoji: "👏", color: "#ffb703", hue: 40 },
  { id: "hat", label: "Hat", emoji: "✨", color: "#3dd6d0", hue: 175 },
  { id: "bloop", label: "Bloop", emoji: "🫧", color: "#9b8cff", hue: 255 },
];
const STEPS = 16;
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const STAGES = [
  { name: "Mystery Egg", xp: 0 },
  { name: "Blobling", xp: 20 },
  { name: "Groovelet", xp: 150 },
  { name: "Funkzilla", xp: 500 },
];
const parse = (s) => s.split("").map((c) => c === "x");
const PRESETS = {
  "Four on the floor": { kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x.", bloop: "................" },
  Breakbeat: { kick: "x.....x...x.....", snare: "....x..x....x...", hat: "x.x.x.x.x.x.x.xx", bloop: "......x.....x..." },
  Dreamy: { kick: "x.......x.......", snare: "................", hat: "..x.....x.....x.", bloop: "x..x..x...x..x.." },
  "Chaos 🎲": null,
};
const emptyGrid = () => Object.fromEntries(TRACKS.map((t) => [t.id, Array(STEPS).fill(false)]));
const LINES = {
  egg: ["…(the egg vibrates)", "Something is hatching…"],
  sleeping: ["zzz… press play?", "Wake me with a beat…"],
  chill: ["Mmm, smooth.", "Add some spice?"],
  happy: ["This slaps!", "Bop bop bop!"],
  hyped: ["MAXIMUM GROOVE!!", "I CAN’T FEEL MY FEET"],
  bored: ["Same loop again… 🥱", "Change something, please!"],
};

function makeNoise(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function playSound(ctx, noise, id, t, step) {
  const g = ctx.createGain();
  g.connect(ctx.destination);
  if (id === "kick" || id === "bloop") {
    const o = ctx.createOscillator();
    if (id === "kick") {
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    } else {
      o.type = "triangle";
      o.frequency.value = SCALE[(step * 3) % SCALE.length];
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    }
    o.connect(g);
    o.start(t);
    o.stop(t + 0.32);
  } else {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = id === "hat" ? 7000 : 1800;
    g.gain.setValueAtTime(id === "hat" ? 0.25 : 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (id === "hat" ? 0.05 : 0.18));
    s.connect(f);
    f.connect(g);
    s.start(t);
    s.stop(t + 0.2);
  }
}

function load(k, d) {
  try {
    const v = localStorage.getItem(k);
    return v === null ? d : JSON.parse(v);
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
}

function Creature({ mood, stage, hue, bump, boop }) {
  const body = `hsl(${hue} 80% 62%)`;
  const dark = `hsl(${hue} 70% 38%)`;
  const eyes = {
    sleeping: (<><path d="M76 118h18M106 118h18" stroke="#222" strokeWidth="4" strokeLinecap="round" /></>),
    bored: (<><circle cx="85" cy="118" r="8" fill="#fff" /><circle cx="115" cy="118" r="8" fill="#fff" /><rect x="76" y="108" width="48" height="9" fill={body} /><circle cx="85" cy="121" r="3.5" fill="#222" /><circle cx="115" cy="121" r="3.5" fill="#222" /></>),
    hyped: (<><circle cx="85" cy="116" r="12" fill="#fff" /><circle cx="115" cy="116" r="12" fill="#fff" /><circle cx="85" cy="116" r="6" fill="#222" /><circle cx="115" cy="116" r="6" fill="#222" /></>),
  };
  const normalEyes = (<><circle cx="85" cy="118" r="8" fill="#fff" /><circle cx="115" cy="118" r="8" fill="#fff" /><circle cx="86" cy="119" r="4" fill="#222" /><circle cx="116" cy="119" r="4" fill="#222" /></>);
  const mouth = {
    sleeping: <path d="M88 150 Q100 154 112 150" />,
    chill: <path d="M88 148 Q100 158 112 148" />,
    happy: <path d="M84 146 Q100 168 116 146" />,
    hyped: <ellipse cx="100" cy="153" rx="12" ry="10" fill="#4a1022" />,
    bored: <path d="M88 154 L112 154" />,
  };
  return (
    <svg viewBox="0 0 200 220" className="creature" onClick={boop} role="button" aria-label="Boop the creature">
      <ellipse cx="100" cy="205" rx="55" ry="8" fill="rgba(0,0,0,.35)" />
      <g key={bump} className={bump === "idle" ? "idle" : "bump"}>
        {stage >= 2 && (<g stroke={dark} strokeWidth="4" strokeLinecap="round"><path d="M75 70 Q65 40 55 35" fill="none" /><path d="M125 70 Q135 40 145 35" fill="none" /><circle cx="55" cy="35" r="6" fill="#ffe066" /><circle cx="145" cy="35" r="6" fill="#ffe066" /></g>)}
        {stage === 0 ? (
          <>
            <ellipse cx="100" cy="130" rx="54" ry="70" fill="#f6f1e4" stroke="#d8cfb8" strokeWidth="3" />
            <circle cx="80" cy="110" r="9" fill={body} /><circle cx="118" cy="145" r="12" fill={body} /><circle cx="110" cy="95" r="6" fill={body} />
          </>
        ) : (
          <>
            <path d="M30 150 Q28 70 100 66 Q172 70 170 150 Q168 200 100 200 Q32 200 30 150Z" fill={body} stroke={dark} strokeWidth="4" />
            <ellipse cx="78" cy="88" rx="16" ry="8" fill="rgba(255,255,255,.35)" />
            {eyes[mood] || normalEyes}
            {stage >= 3 && <g><rect x="66" y="105" width="30" height="20" rx="6" fill="#111" /><rect x="104" y="105" width="30" height="20" rx="6" fill="#111" /><rect x="96" y="112" width="8" height="4" fill="#111" /></g>}
            <g fill="none" stroke="#3a1020" strokeWidth="4" strokeLinecap="round">{mouth[mood] || mouth.chill}</g>
            <ellipse cx="66" cy="140" rx="9" ry="5" fill="rgba(255,90,120,.45)" /><ellipse cx="134" cy="140" rx="9" ry="5" fill="rgba(255,90,120,.45)" />
          </>
        )}
        {stage >= 3 && <polygon points="70,72 78,48 90,66 100,42 110,66 122,48 130,72" fill="#ffd23f" stroke="#c99a00" strokeWidth="3" />}
      </g>
    </svg>
  );
}

export default function App() {
  const [grid, setGrid] = useState(() => {
    const g = emptyGrid();
    parse(PRESETS["Four on the floor"].kick).forEach((v, i) => (g.kick[i] = v));
    parse(PRESETS["Four on the floor"].hat).forEach((v, i) => (g.hat[i] = v));
    return g;
  });
  const [bpm, setBpm] = useState(110);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(-1);
  const [xp, setXp] = useState(() => load("blobsonic-xp", 0));
  const [name, setName] = useState(() => load("blobsonic-name", "Blobby"));
  const [same, setSame] = useState(0);
  const [loops, setLoops] = useState(0);
  const [hearts, setHearts] = useState([]);
  const [news, setNews] = useState("");
  const gridRef = useRef(grid);
  const bpmRef = useRef(bpm);
  const ctxRef = useRef(null);
  const noiseRef = useRef(null);
  const sigRef = useRef("");
  gridRef.current = grid;
  bpmRef.current = bpm;

  const counts = TRACKS.map((t) => grid[t.id].filter(Boolean).length);
  const notes = counts.reduce((a, b) => a + b, 0);
  const hue = notes ? Math.round(TRACKS.reduce((s, t, i) => s + t.hue * counts[i], 0) / notes) : 200;
  const stage = STAGES.reduce((s, st, i) => (xp >= st.xp ? i : s), 0);
  const energy = notes / 40;
  let mood = "chill";
  if (stage === 0) mood = "egg";
  else if (notes === 0 || !playing) mood = notes === 0 ? "sleeping" : energy > 0.5 ? "happy" : "chill";
  else if (same >= 3) mood = "bored";
  else if (energy > 0.55) mood = "hyped";
  else if (energy > 0.25) mood = "happy";
  const bump = playing && cur >= 0 && (grid.kick[cur] || grid.snare[cur]) ? "b" + cur : "idle";
  const line = LINES[mood][Math.floor(loops / 2) % 2];
  const next = STAGES[stage + 1];
  const pct = next ? Math.round(((xp - STAGES[stage].xp) / (next.xp - STAGES[stage].xp)) * 100) : 100;

  useEffect(() => { save("blobsonic-xp", xp); }, [xp]);
  useEffect(() => { save("blobsonic-name", name); }, [name]);
  useEffect(() => {
    if (stage > 0) { setNews(`🎉 ${name} evolved into a ${STAGES[stage].name}!`); const t = setTimeout(() => setNews(""), 4000); return () => clearTimeout(t); }
  }, [stage]);

  useEffect(() => {
    if (!playing) { setCur(-1); return; }
    const ctx = ctxRef.current || (ctxRef.current = new (window.AudioContext || window.webkitAudioContext)());
    if (!noiseRef.current) noiseRef.current = makeNoise(ctx);
    ctx.resume();
    let nextT = ctx.currentTime + 0.05, step = 0;
    const id = setInterval(() => {
      while (nextT < ctx.currentTime + 0.12) {
        const s = step;
        TRACKS.forEach((tr) => { if (gridRef.current[tr.id][s]) playSound(ctx, noiseRef.current, tr.id, nextT, s); });
        const delay = Math.max(0, (nextT - ctx.currentTime) * 1000);
        setTimeout(() => setCur(s), delay);
        if (s === STEPS - 1) setTimeout(() => {
          const sig = JSON.stringify(gridRef.current);
          setSame((n) => (sig === sigRef.current ? n + 1 : 0));
          sigRef.current = sig;
          setLoops((l) => l + 1);
          const n = Object.values(gridRef.current).flat().filter(Boolean).length;
          setXp((x) => x + n);
        }, delay);
        step = (step + 1) % STEPS;
        nextT += 60 / bpmRef.current / 4;
      }
    }, 25);
    return () => clearInterval(id);
  }, [playing]);

  const toggle = (id, i) => setGrid((g) => ({ ...g, [id]: g[id].map((v, j) => (j === i ? !v : v)) }));
  const applyPreset = (key) => {
    if (key === "Chaos 🎲") {
      const g = emptyGrid();
      TRACKS.forEach((t) => g[t.id].forEach((_, i) => (g[t.id][i] = Math.random() < (t.id === "hat" ? 0.4 : 0.22))));
      setGrid(g);
    } else {
      const p = PRESETS[key], g = emptyGrid();
      TRACKS.forEach((t) => parse(p[t.id]).forEach((v, i) => (g[t.id][i] = v)));
      setGrid(g);
    }
  };
  const boop = () => {
    const ctx = ctxRef.current || (ctxRef.current = new (window.AudioContext || window.webkitAudioContext)());
    if (!noiseRef.current) noiseRef.current = makeNoise(ctx);
    ctx.resume();
    playSound(ctx, noiseRef.current, "bloop", ctx.currentTime, Math.floor(Math.random() * 7));
    setXp((x) => x + 3);
    const id = Date.now() + Math.random();
    setHearts((h) => [...h, { id, x: 30 + Math.random() * 40 }]);
    setTimeout(() => setHearts((h) => h.filter((e) => e.id !== id)), 1200);
  };

  return (
    <div className="app" style={{ "--hue": hue }}>
      <header>
        <h1>Blobsonic</h1>
        <p>Build a beat. Raise a creature. Don’t let it get bored.</p>
      </header>
      <main>
        <section className="card pet">
          <div className="bubble">{news || line}</div>
          <div className="stage">
            <Creature mood={mood} stage={stage} hue={hue} bump={bump} boop={boop} />
            {hearts.map((h) => <span key={h.id} className="heart" style={{ left: h.x + "%" }}>💖</span>)}
          </div>
          <input className="name" value={name} maxLength={14} onChange={(e) => setName(e.target.value)} aria-label="Creature name" />
          <div className="sub">{STAGES[stage].name} · mood: {mood}</div>
          <div className="bar"><div style={{ width: pct + "%" }} /></div>
          <div className="sub">{next ? `${xp} / ${next.xp} XP to ${next.name}` : `${xp} XP · max evolution 👑`}</div>
          <div className="sub small">Tip: tap the creature to boop it.</div>
        </section>
        <section className="card seq">
          <div className="controls">
            <button className="play" onClick={() => setPlaying((p) => !p)}>{playing ? "⏸ Stop" : "▶ Play"}</button>
            <label>Tempo {bpm}<input type="range" min="70" max="170" value={bpm} onChange={(e) => setBpm(+e.target.value)} /></label>
          </div>
          <div className="grid">
            {TRACKS.map((t) => (
              <div className="row" key={t.id}>
                <span className="lab">{t.emoji}<b>{t.label}</b></span>
                {grid[t.id].map((on, i) => (
                  <button key={i} aria-label={`${t.label} step ${i + 1}`} aria-pressed={on}
                    className={"cell" + (on ? " on" : "") + (cur === i ? " cur" : "") + (i % 4 === 0 ? " beat" : "")}
                    style={{ "--c": t.color }} onClick={() => toggle(t.id, i)} />
                ))}
              </div>
            ))}
          </div>
          <div className="presets">
            {Object.keys(PRESETS).map((k) => <button key={k} onClick={() => applyPreset(k)}>{k}</button>)}
            <button onClick={() => setGrid(emptyGrid())}>Clear</button>
          </div>
        </section>
      </main>
    </div>
  );
}
