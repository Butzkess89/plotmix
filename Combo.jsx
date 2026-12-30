// THE COMBO (owner decision 2026-12-29): an old TV with a tape slot that ate the movies. Its screen
// is how it talks, its slot is its mouth. Everything here is pre-rendered stop-motion with live text
// on top; the renders come from docs/lab/film. Rules, scoring and saves live in PlotMix.jsx.
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { MUTTER_LINES, POKED_LINES } from "./comboLines.js";
import { SHOWS, Snow } from "./ComboShows.jsx";
export * from "./comboLines.js";
export { nextShow, warmShow, Clip } from "./ComboShows.jsx";

export const VT = "'VT323','Courier New',monospace";
export const PEN = "'Permanent Marker','Comic Sans MS',cursive";
const DISPLAY = "'Rubik Mono One',sans-serif";
// Lengths on the 402px-wide scene, shrinking with narrower phones.
export const px = (n) => `calc(min(100vw, 402px) * ${(n / 402).toFixed(5)})`;
const ART = "/combo/";

export const SHOP_BG = { backgroundColor: "#0A1416", backgroundImage: "linear-gradient(90deg, rgba(232,20,110,0.10), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(20,190,220,0.12))" };
export const VFD = { background: "#030807", border: "2px solid #000", borderRadius: 7, boxShadow: "inset 0 0 14px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.12)", fontFamily: VT, color: "#7FF5E4", textShadow: "0 0 7px rgba(60,255,225,0.75)" };
// A chunky player key.
export const key = (c = "cream") => {
  const [a, b, edge, ink] = { cream: ["#F1E9D3", "#CFC4A6", "#7C7257", "#1E1A14"], red: ["#E23A3F", "#AE1520", "#5C060D", "#FFF6E8"], dark: ["#3A3A42", "#232329", "#08080A", "#F1E9D3"], teal: ["#22A79B", "#0C776E", "#04413C", "#FFFFFF"] }[c];
  return { background: `linear-gradient(180deg, ${a}, ${b}) ${b}`, color: ink, border: "1px solid #050507", borderRadius: 7, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 4px 0 ${edge}, 0 6px 10px rgba(0,0,0,0.55)`, fontFamily: DISPLAY, textTransform: "uppercase", cursor: "pointer", padding: 0, touchAction: "manipulation" };
};

// The scene is 402 x 960: the shelf and neon, the TV from y=130, its screen at (35,164) 332 x 250,
// the mouth at 390-720, the counter edge at 697. The deck (402 x 168) is fixed to the bottom of the phone.
export const DECK_H = 168;
const MOUTH_Y = 390, MOUTH_H = 330;
// Each move: its sheet, first frame, frame count, time per frame. 12-ish pictures a second, on purpose.
const MOVES = {
  eat:  { sheet: "eat",  of: 23, from: 0,  n: 23, ms: 72 },
  burp: { sheet: "eat",  of: 23, from: 19, n: 4,  ms: 100 },
  chew: { sheet: "chew", of: 5,  from: 0,  n: 10, ms: 85 },
  spit: { sheet: "spit", of: 10, from: 0,  n: 10, ms: 95 },
  gulp: { sheet: "gulp", of: 7,  from: 0,  n: 7,  ms: 125 },
  // Somebody we never see thumps the set, twice. It really rocks.
  fix:  { rock: [0, 1, 2, 3, -1, -1, -1, 0, 1, 2, 3, -1, -1, -1, -1, -1, -1, -1], n: 18, ms: 85, slaps: [0, 7] },
};
const FEATHER = { WebkitMaskImage: "linear-gradient(180deg, transparent 0, #000 5%, #000 90%, transparent 100%)", maskImage: "linear-gradient(180deg, transparent 0, #000 5%, #000 90%, transparent 100%)" };
const JOLT = [[2, -1, 0.35], [-3, 1, -0.4], [1, 2, 0.25], [-1, -2, -0.3], [3, 0, 0.4]];
const eatLine = (f) => f < 1 ? ["STOP", "OOH."] : f < 8 ? ["PLAY", "CHOMP."] : f < 9 ? ["STOP", "ANOTHER?"] : f < 16 ? ["PLAY", "CHOMP."] : f < 20 ? ["REC", "MIXING..."] : ["EJECT", "BURP."];
const sheet = (name, i, of) => ({ backgroundImage: `url(${ART}${name}.webp)`, backgroundRepeat: "no-repeat", backgroundSize: `100% ${of * 100}%`, backgroundPosition: `0 ${of > 1 ? i / (of - 1) * 100 : 0}%` });

export function preloadCombo() {
  if (typeof Image === "undefined") return;
  ["eat", "chew", "spit", "gulp", "idle-0", "idle-1", "idle-2", "idle-3", "out", "thump", "trophy", "tiles", "deck-a", "deck-b", "deck-c", "deck-d", "deck-e"].forEach((n) => { const i = new Image(); i.src = `${ART}${n}.webp`; });
}

// Handwriting that always fits its label.
function PenLabel({ text, x, y, w, h, deg }) {
  const t = String(text || ""), words = t.split(" ");
  let lines = [t], size = Math.min(23, (w - 14) / (t.length * 0.66));
  if (size < 15 && words.length > 1) {
    let best = 1, gap = 1e9;
    for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length); if (d < gap) { gap = d; best = i; } }
    lines = [words.slice(0, best).join(" "), words.slice(best).join(" ")];
    size = Math.min(17, (w - 14) / (Math.max(...lines.map((l) => l.length)) * 0.66));
  }
  return (
    <div data-tape="" style={{ position: "absolute", left: px(x), top: px(y), width: px(w), height: px(h), transformOrigin: "0 0", transform: `rotate(${deg}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: PEN, fontSize: px(size), lineHeight: 1, color: "#17131C", whiteSpace: "nowrap", textTransform: "uppercase" }}>
      {lines.map((l, i) => <span key={i}>{l}{i < lines.length - 1 ? " " : ""}</span>)}
    </div>
  );
}

// For a flawless solve (first guess, no hints): a cheap brass trophy slides along the counter.
function Trophy({ reducedMotion, sfx }) {
  const [i, setI] = useState(reducedMotion ? 3 : 0);
  useEffect(() => { if (i === 2) sfx.clunk?.(); if (i >= 3) return; const id = setTimeout(() => setI(i + 1), 120); return () => clearTimeout(id); }, [i]);
  return <div role="img" aria-label="A brass trophy. Perfect solve, first place of one." data-trophy="" style={{ position: "absolute", left: 0, top: px(MOUTH_Y), width: "100%", height: px(MOUTH_H), ...FEATHER, ...sheet("trophy", i, 4) }} />;
}
// Where the screen goes in each picture of the set rocking: [x, y, degrees], from the renderer.
const ROCK = [[17.2, 2.4, 2.45], [-9, 8.9, -1.33], [4.7, 0.6, 0.66], [-1.7, 1.7, -0.26]];

// play: {id, name, say:[top, text, small], hold, show}; rest: "idle" | "out" | "empty".
export function ComboStage({ play, rest = "idle", guts = 0, say = null, top = "PLAY", clock = "3:07 AM", clockLabel, clockAlarm = false, status, movies = [], prize = false, broken = false, onFix, overlay, children, reducedMotion = false, sfx = {}, onDone }) {
  const [f, setF] = useState(-1);            // frame of the current move, -1 = resting
  const [held, setHeld] = useState(null);     // the line stays up a moment after the move
  const [mutter, setMutter] = useState(null); // back-talk, in the corner so it never covers the plot
  const [poke, setPoke] = useState(0);
  const doneRef = useRef(onDone); doneRef.current = onDone;
  const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const finish = () => { clear(); setF(-1); setHeld(null); doneRef.current?.(play); };
  useEffect(() => {
    if (!play) return;
    clear();
    const m = MOVES[play.name], hold = play.hold ?? 0;
    if (play.name === "show") {
      setF(-1); setHeld(null);
      timers.current.push(setTimeout(finish, play.ms || SHOWS[play.show][1]));
      return clear;
    }
    if (reducedMotion || !m) {
      setF(-1); setHeld(play.say || null);
      timers.current.push(setTimeout(finish, play.say ? Math.max(1100, hold) : 0));
      return clear;
    }
    const step = (i) => {
      if (i >= m.n) { setF(-1); setHeld(play.say || null); timers.current.push(setTimeout(finish, hold)); return; }
      setF(i);
      const k = (m.from || 0) + i;
      if (play.name === "eat" || play.name === "burp") { if (k === 0 || k === 8) sfx.clunk?.(); else if (k < 16 && k % 2) sfx.chomp?.(); else if (k === 16) sfx.mix?.(); else if (k === 20) sfx.burp?.(); }
      else if (play.name === "chew") { if (i % 2 === 0) sfx.chomp?.(); }
      else if (play.name === "spit") { if (i === 1) sfx.mix?.(); if (i === 4 || i === 7) sfx.clunk?.(); }
      else if (play.name === "gulp") { if (i < 5 && i % 2 === 0) sfx.chomp?.(); if (i === 6) sfx.burp?.(); }
      else if (play.name === "fix") { if (m.slaps.includes(i)) sfx.slap?.(); }
      timers.current.push(setTimeout(() => step(i + 1), play.name === "eat" && (k === 0 || k === 8) ? 480 : m.ms)); // a beat for "OOH." and "ANOTHER?"
    };
    if (play.name === "eat") setF(0); // while the curtains open, the first movie is already waiting
    timers.current.push(setTimeout(() => step(0), play.delay || 0));
    return clear;
  }, [play?.id]);

  // Left alone, it talks to itself.
  const quiet = !play && !say && !broken && !overlay;
  useEffect(() => {
    if (!quiet) return;
    const id = setInterval(() => { setMutter(pickLine(MUTTER_LINES)); }, 13000);
    return () => clearInterval(id);
  }, [quiet]);
  useEffect(() => { if (!mutter) return; const id = setTimeout(() => setMutter(null), 2300); return () => clearTimeout(id); }, [mutter]);
  useEffect(() => { if (!poke) return; const id = setTimeout(() => setPoke(0), 170); return () => clearTimeout(id); }, [poke]);
  const touch = (e) => {
    const b = e.currentTarget.getBoundingClientRect(), k = b.width / 402, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k;
    if (x < 10 || x > 392 || y < 130 || y > 440) return;
    if (broken) { onFix?.(); return; }
    if (!quiet) return;
    setPoke(1 + Math.floor(Math.random() * 4)); setMutter(pickLine(POKED_LINES)); sfx.clunk?.();
  };

  const m = play && f >= 0 ? MOVES[play.name] : null;
  const mouth = m && m.sheet ? m : null;
  const frame = mouth ? (m.from + f) % m.of : 0;
  const pose = m?.rock ? m.rock[Math.min(f, m.n - 1)] : -1, rock = pose >= 0 ? ROCK[pose] : null;
  const mended = m?.rock && f > m.slaps[1] + 1;
  const rough = mouth && (play.name === "chew" || (m.sheet === "eat" && frame > 0 && frame !== 8) || (play.name === "spit" && f < 4) || (play.name === "gulp" && f < 5));
  const j = reducedMotion ? [0, 0, 0] : poke ? JOLT[poke] : rough ? (m.sheet === "eat" && frame === 20 ? [0, 6, -0.8] : JOLT[f % 5]) : [0, 0, 0];
  const eating = mouth?.sheet === "eat";
  const line = eating ? eatLine(frame) : mended ? ["PLAY", play.say[1]] : (mouth && play.say) || held || say;
  const snowy = broken && !mended && !(m?.rock && (f === 2 || f === 3)); // the first thump nearly does it
  const Show = play?.name === "show" ? SHOWS[play.show][0] : null;
  const still = Show ? null : rest === "out" ? "out" : rest === "empty" ? null : `idle-${Math.min(3, guts)}`;
  const osd = { fontSize: px(19), lineHeight: 1 };
  const topText = line ? line[0] : mutter || top;
  return (
    <div style={{ position: "relative", width: px(402), height: px(960), margin: "0 auto", transform: `translate(${j[0]}px, ${j[1]}px) rotate(${j[2]}deg)`, transformOrigin: "50% 57%" }}>
      <img src={`${ART}shop.webp`} alt="" aria-hidden="true" draggable="false" fetchpriority="high" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", userSelect: "none", pointerEvents: "none" }} />
      {(eating || Show) && <span role="status" aria-label="Tape change" className="sr-only">The machine eats two movies.</span>}
      {Show && play.next === "eat" && <div aria-hidden="true" style={{ position: "absolute", left: 0, top: px(MOUTH_Y), width: "100%", height: px(MOUTH_H), ...FEATHER, ...sheet("eat", 0, 23) }} />}
      {(mouth || still) && <div aria-hidden="true" data-combo-move={m || Show ? play.name : "rest"} style={{ position: "absolute", left: 0, top: px(MOUTH_Y), width: "100%", height: px(MOUTH_H), pointerEvents: "none",
        ...(mouth ? sheet(m.sheet, frame, m.of) : { backgroundImage: `url(${ART}${still}.webp)`, backgroundSize: "100% 100%" }), ...FEATHER }} />}
      {rest === "out" && !mouth && !Show && prize && <Trophy reducedMotion={reducedMotion} sfx={sfx} />}
      {rest === "out" && !mouth && movies.length === 2 && (<>
        <PenLabel text={movies[0]} x={4.7} y={553.3} w={216.3} h={36.8} deg={1.7} />
        <PenLabel text={movies[1]} x={5} y={610.5} w={219.8} h={36.5} deg={-2.4} />
      </>)}
      {rock && <div aria-hidden="true" data-thump="" style={{ position: "absolute", inset: 0, ...sheet("thump", pose, 4) }} />}
      {/* The screen. The words sit under the glass: tube glow, scan lines, then the room's reflection. */}
      {(Show || snowy || overlay) && !rock && <div aria-hidden="true" style={{ position: "absolute", left: px(31), top: px(160), width: px(340), height: px(258), borderRadius: px(12), background: "#060608" }} />}
      <div style={{ position: "absolute", left: px(35), top: px(164), width: px(332), height: px(250), overflow: "hidden", borderRadius: `${px(12)} / ${px(10)}`, clipPath: "polygon(0.8% 2.5%, 25% 0.5%, 75% 0.5%, 99.2% 2.5%, 99% 50%, 97.6% 97.5%, 50% 99.6%, 2.4% 97.5%, 1% 50%)", color: "#D3DAF4", fontFamily: VT, fontSize: px(16), transformOrigin: "0 0", transform: rock ? `translate(${px(rock[0])}, ${px(rock[1])}) rotate(${rock[2]}deg)` : "none", textShadow: "0.700px 0 rgba(255,70,90,0.45), -0.700px 0 rgba(70,210,255,0.45), 0 0 7px rgba(175,195,255,0.55)" }}>
        <div style={{ position: "absolute", inset: 0, ...(snowy ? { animation: "comboGarble 0.5s steps(4) infinite", filter: "blur(0.800px)" } : {}) }}>
          <div style={{ position: "absolute", left: px(24), right: px(24), top: px(17), display: "flex", justifyContent: "space-between", gap: 8, ...osd }}>
            <span aria-hidden="true" style={{ whiteSpace: "nowrap" }}>{topText}{topText === "PLAY" ? <svg width="0.750em" height="0.750em" viewBox="0 0 10 10" style={{ marginLeft: "0.400em" }}><path d="M0 0L10 5L0 10Z" fill="currentColor" /></svg> : ""}</span>
            <span aria-label={clockLabel} aria-hidden={clockLabel ? undefined : "true"} style={{ whiteSpace: "nowrap", ...(clockLabel ? { fontSize: px(29), marginTop: px(-5) } : {}), ...(clockAlarm ? { color: "#FFE14A", animation: reducedMotion ? "none" : "comboBlink 1s steps(2) infinite" } : {}) }}>{clock}</span>
          </div>
          <div style={{ position: "absolute", left: px(17), right: px(17), top: px(37), bottom: px(35), display: "flex", flexDirection: "column", justifyContent: "center", opacity: line ? 0 : 1 }}>{children}</div>
          {line && (
            <div role={eating ? undefined : "status"} style={{ position: "absolute", inset: `${px(38)} ${px(20)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: px(line[1].length > 34 ? 29 : line[1].length > 12 ? 35 : 48), lineHeight: 1.02 }}>
              <span>{line[1]}</span>
              {line[2] && <span style={{ fontSize: px(21), marginTop: px(10), opacity: 0.92 }}>{line[2]}</span>}
            </div>
          )}
          <div style={{ position: "absolute", left: px(24), right: px(24), bottom: px(15), display: "flex", justifyContent: "space-between", ...osd }}>{status}</div>
        </div>
        {/* Tape grain and the torn line every recorder left at the bottom of the picture. */}
        {!reducedMotion && <div aria-hidden="true" className="tape-grain" style={{ position: "absolute", inset: 0 }} />}
        {!reducedMotion && <div aria-hidden="true" className="tape-tear" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: px(7) }} />}
        {Show && play.show === "on" && play.line && <div style={{ position: "absolute", inset: `0 ${px(26)}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", background: "#0046C4", margin: `0 ${px(-26)}`, padding: `0 ${px(26)}`, fontSize: px(33), lineHeight: 1.05 }}>{play.line}</div>}
        {Show && <Show key={play.id} sfx={sfx} />}
        {Show && play.show === "ad" && <div aria-hidden="true" style={{ position: "absolute", right: px(20), bottom: px(16), fontSize: px(18), lineHeight: 1, color: "#fff", textShadow: "0 0 3px #000, 1px 1px 0 #000, -1px 1px 0 #000", animation: "comboLate 0.1s 1.5s both" }}>TAP TO SKIP</div>}
        {overlay}
        {snowy && !reducedMotion && <Snow strength={0.74} />}
        {snowy && reducedMotion && <div style={{ position: "absolute", inset: 0, background: "#8b8f98" }} />}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.2) 0 1px, rgba(0,0,0,0) 1px 3px), radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,4,30,0.5) 100%)" }} />
        {rough && play.name === "chew" && <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: `${(f * 23) % 80}%`, height: px(26), background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.35), transparent)" }} />}
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: px(150), width: "100%", height: px(280), backgroundImage: `url(${ART}gloss.webp)`, backgroundSize: "100% 100%", mixBlendMode: "screen", pointerEvents: "none", visibility: rock ? "hidden" : "visible", clipPath: `inset(${px(14)} ${px(36)} ${px(17)})` }} />
      {(quiet || broken) && <div data-tv="" onPointerDown={touch} style={{ position: "absolute", inset: 0 }} />}
      {broken && <button onClick={onFix} className="sr-only">Hit the TV to fix it</button>}
    </div>
  );
}
const lastLine = {};
export function pickLine(list) { const pool = list.filter((l) => l !== lastLine[list[0]]); return (lastLine[list[0]] = pool[Math.floor(Math.random() * pool.length)]); }

// The plot, set as large as the screen allows.
export function ComboPlot({ text }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const fit = () => { let n = 25; do { el.style.fontSize = px(n); n -= 0.5; } while (n > 14 && el.offsetHeight > el.parentElement.clientHeight); };
    fit(); let on = true; document.fonts?.ready.then(() => on && fit());
    window.addEventListener("resize", fit);
    return () => { on = false; window.removeEventListener("resize", fit); };
  }, [text]);
  return <p ref={ref} style={{ margin: 0, fontFamily: VT, lineHeight: 1.03, textAlign: "center" }}>{text}</p>;
}

export function ComboStatus({ tape, total, streak, budget }) {
  return (<>
    <span role="img" aria-label={`Scene ${tape} of ${total}`}>TAPE {tape}/{total}</span>
    <span aria-label={`Streak: ${streak}`}>{streak} in a row</span>
    <div aria-label="Studio budget">{budget}</div>
  </>);
}

// The deck under your thumbs. The keys are in the photograph; these are the places to press.
const KEYS = { a: [["hints", 14, 82], ["guess", 106, 190], ["right", 306, 82]], b: [["rewind", 12, 76], ["hints", 96, 76], ["guess", 180, 126], ["right", 314, 76]], c: [["hints", 14, 82], ["guess", 106, 282]], e: [["rewind", 12, 76], ["hints", 96, 76], ["guess", 180, 210]] };
export function ComboDeck({ keys, children }) {
  const base = keys.rewind ? (keys.right ? "b" : "e") : keys.right ? "a" : "c";
  const art = base === "b" && keys.right.back ? "d" : base;
  return (
    <div style={{ position: "relative", width: px(402), height: px(DECK_H), margin: "0 auto", backgroundImage: `url(${ART}deck-${art}.webp)`, backgroundSize: "100% 100%", boxShadow: "0 -10px 24px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "absolute", left: px(20), right: px(20), top: px(15), height: px(45) }}>{children}</div>
      {KEYS[base].map(([name, x, w]) => { const b = keys[name]; return <button key={name} aria-label={b.label} onClick={b.onClick} disabled={b.disabled} className="deck-key" style={{ position: "absolute", left: px(x), top: px(74), width: px(w), height: px(66), padding: 0, border: 0, borderRadius: 7, background: b.disabled ? "rgba(6,6,9,0.58)" : "transparent", cursor: b.disabled ? "not-allowed" : "pointer", touchAction: "manipulation" }} />; })}
    </div>
  );
}

const PAPER = { background: "linear-gradient(180deg,#FBF8EC,#F1ECDA)", color: "#28241F" };
const TORN = "conic-gradient(from -45deg at 50% 100%, #0000 90deg, #000 0) 50% 0/14px 7px repeat-x, linear-gradient(#000 0 0) 0 6.500px/100% 100% no-repeat";
const rule = <div aria-hidden="true" style={{ borderTop: "2px dashed #A39B86", margin: "9px 0" }} />;
const Row = ({ a, b, label, strong }) => <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 21, lineHeight: 1.12, ...(strong ? { fontSize: 25 } : {}) }}><span>{a}</span><span aria-label={label}>{b}</span></div>;

// Every round ends with a receipt from the machine.
export function ComboReceipt({ won, title, headline, sub, stamp, rows, dots, bonus, onBonus, isDaily, money, connection, isLast, onNext, onMeasure, reducedMotion, sfx = {} }) {
  const box = useRef(null);
  const [more, setMore] = useState(false);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const tell = () => onMeasure?.(el.offsetHeight);
    tell(); const ro = new ResizeObserver(tell); ro.observe(el);
    return () => { ro.disconnect(); onMeasure?.(0); };
  }, []);
  useEffect(() => { if (!reducedMotion) sfx.print?.(); }, []);
  // Taps only count once it has finished printing: until then the buttons are still moving.
  const [ready, setReady] = useState(!!reducedMotion);
  useEffect(() => { if (ready) return; const id = setTimeout(() => setReady(true), 850); return () => clearTimeout(id); }, []);
  useEffect(() => { const h = (e) => { if (e.key === "Escape") { if (more) setMore(false); else onNext(); } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [more, onNext]);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, display: "flex", justifyContent: "center", alignItems: "flex-end", overflow: "hidden" }}>
      <div ref={box} style={{ width: "min(372px, calc(100vw - 20px))", maxHeight: "100dvh", overflowY: "auto", overflowX: "hidden", boxSizing: "border-box", padding: "20px 20px max(16px, env(safe-area-inset-bottom))", ...PAPER, WebkitMask: TORN, mask: TORN, fontFamily: VT, pointerEvents: ready ? "auto" : "none", animation: reducedMotion ? "none" : "comboPrint 0.8s steps(9) both" }}>
        {more ? (<>
          <div style={{ fontSize: 28, lineHeight: 1, textAlign: "center" }}>THE CONNECTION</div>{rule}
          <p style={{ margin: "0 0 16px", fontFamily: "'Outfit',sans-serif", fontWeight: 500, fontSize: 16, lineHeight: 1.45 }}>{connection}</p>
          <button onClick={() => setMore(false)} style={{ ...key("dark"), width: "100%", height: 46, fontSize: 13 }}>Close</button>
        </>) : (<>
          <div style={{ textAlign: "center", fontSize: 16, lineHeight: 1, opacity: 0.75 }}>PLOTMIX VIDEO · OPEN ALL NIGHT. SADLY.</div>{rule}
          {title && <div style={{ textAlign: "center", fontFamily: DISPLAY, fontSize: title.length > 30 ? 15 : title.length > 20 ? 18 : 22, lineHeight: 1.15, textTransform: "uppercase", overflowWrap: "anywhere", margin: "2px 0 6px" }}>{title}</div>}
          <div style={{ textAlign: "center", fontSize: 23, lineHeight: 1.05, textTransform: "uppercase" }}>{headline}</div>
          {sub && <div style={{ textAlign: "center", fontFamily: "'Outfit',sans-serif", fontWeight: 500, fontSize: 14, lineHeight: 1.3, margin: "5px 0 0" }}>{sub}</div>}
          {rule}
          <div style={{ position: "relative" }}>
            {rows.map((r) => <Row key={r.a} {...r} />)}
            {stamp && <div role="img" aria-label={stamp} style={{ position: "absolute", left: "60%", top: "50%", transform: "translate(-50%,-50%) rotate(-10deg)", border: "4px solid #C3172B", borderRadius: 6, color: "#C3172B", fontFamily: DISPLAY, fontSize: 25, lineHeight: 1, padding: "8px 12px", opacity: 0.86, mixBlendMode: "multiply", animation: reducedMotion ? "none" : "comboStamp 0.2s steps(3) 0.9s both" }}>{stamp.toUpperCase()}</div>}
          </div>
          {dots?.length > 1 && <div aria-label="Card results" style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            {dots.map((d, i) => <span key={i} style={{ width: 26, height: 26, boxSizing: "border-box", borderRadius: 3, border: "2px solid #28241F", background: d === "check" ? "#0C776E" : d === "x" ? "#C3172B" : "transparent", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, lineHeight: 1 }}>{d === "check" ? <svg width="14" height="11" viewBox="0 0 14 11"><path d="M1 5.500 5 9.500 13 1" fill="none" stroke="#fff" strokeWidth="2.600" /></svg> : d === "x" ? <svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 1l10 10M11 1 1 11" stroke="#fff" strokeWidth="2.600" /></svg> : null}</span>)}
          </div>}
          {bonus && (<div role="group" aria-label="Which came first?">{rule}
            <div style={{ textAlign: "center", fontSize: 21, lineHeight: 1, marginBottom: 9 }}>{isDaily ? "Just for fun: which came out first?" : bonus.capped ? "Which came out first? (Budget's full)" : `+${money(1)} bonus: which came out first?`}</div>
            <div style={{ display: "flex", gap: 10, marginBottom: 6, fontFamily: DISPLAY }}>
              {bonus.films.map((film, i) => {
                const a = bonus.answer, older = bonus.years[i] < bonus.years[1 - i];
                return <button key={i} onClick={() => onBonus?.(i)} disabled={!!a} aria-label={`${film} came first`} style={{ ...key(!a ? "cream" : older ? "teal" : a.pick === i ? "red" : "dark"), flex: "1 1 0", minWidth: 0, minHeight: 44, padding: "5px 6px", fontSize: film.length > 28 ? 8.5 : film.length > 16 ? 9.5 : 11, lineHeight: 1.15, cursor: a ? "default" : "pointer" }}>{film}{a ? ` · ${bonus.years[i]}` : ""}</button>;
              })}
            </div>
            {bonus.answer && <div role="status" aria-label="Bonus result" style={{ textAlign: "center", fontSize: 20, lineHeight: 1.05, marginTop: 8 }}>{bonus.answer.correct ? (isDaily ? "✓ Film buff! Certified cinephile" : bonus.capped ? `✓ Film buff! Budget's already maxed at ${bonus.max}` : `✓ Film buff! +${money(1)} to the budget`) : isDaily ? "✗ Nope, the other one." : "✗ Nope, the other one. No bonus."}</div>}
          </div>)}
          <div style={{ display: "flex", gap: 10, marginTop: 14, paddingBottom: 5, fontFamily: DISPLAY }}>
            {won && connection && <button onClick={() => setMore(true)} aria-label="The Connection" style={{ ...key("dark"), flex: "1.500 1 0", height: 50, fontSize: 12 }}>The Connection</button>}
            <button onClick={onNext} aria-label={isLast ? "Finish" : "Next"} style={{ ...key("red"), flex: "1 1 0", height: 50, fontSize: 16 }}>{isLast ? "Finish" : "Next"}</button>
          </div>
        </>)}
      </div>
    </div>
  );
}

export function ComboAsk({ title, text, yes, no, onYes, onNo }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(2,4,8,0.72)", zIndex: 390, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={(e) => e.target === e.currentTarget && onNo()}>
      <div role="dialog" aria-label={title} style={{ width: "100%", maxWidth: 340, background: "#0046C4", border: "12px solid #0B0B0D", borderRadius: 22, boxShadow: "0 0 0 2px #2C2A2E, 0 20px 50px #000", padding: "22px 18px 20px", textAlign: "center", fontFamily: VT, color: "#F4F6FF" }}>
        <div style={{ fontSize: 40, lineHeight: 1 }}>{title}</div>
        <div style={{ fontSize: 23, lineHeight: 1.1, margin: "10px 0 20px" }}>{text}</div>
        <div style={{ display: "flex", gap: 10, fontFamily: DISPLAY }}>
          <button onClick={onYes} style={{ ...key("cream"), flex: "1 1 0", height: 50, fontSize: 12 }}>{yes}</button>
          <button onClick={onNo} style={{ ...key("red"), flex: "1.400 1 0", height: 50, fontSize: 12 }}>{no}</button>
        </div>
      </div>
    </div>
  );
}
