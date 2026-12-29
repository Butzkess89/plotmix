// THE COMBO (owner decision 2026-12-29): an old TV with a tape slot that ate the movies. Its screen
// is how it talks, its slot is its mouth. Everything here is pre-rendered stop-motion with live text
// on top; the renders come from docs/lab/film. Rules, scoring and saves live in PlotMix.jsx.
import { useState, useEffect, useLayoutEffect, useRef } from "react";
export { NO_LINES, LOST_LINES, FREE_LINES } from "./comboLines.js";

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

// Each move: its sheet, first frame, frame count, time per frame. 12-ish pictures a second, on purpose.
const MOVES = {
  eat:  { sheet: "eat",  of: 23, from: 0,  n: 23, ms: 72 },
  burp: { sheet: "eat",  of: 23, from: 19, n: 4,  ms: 100 },
  chew: { sheet: "chew", of: 5,  from: 0,  n: 10, ms: 85 },
  spit: { sheet: "spit", of: 10, from: 0,  n: 10, ms: 95 },
  gulp: { sheet: "gulp", of: 7,  from: 0,  n: 7,  ms: 125 },
};
const JOLT = [[2, -1, 0.35], [-3, 1, -0.4], [1, 2, 0.25], [-1, -2, -0.3], [3, 0, 0.4]];
const eatLine = (f) => f < 1 ? ["STOP", "OOH."] : f < 8 ? ["PLAY", "CHOMP."] : f < 9 ? ["STOP", "ANOTHER?"] : f < 16 ? ["PLAY", "CHOMP."] : f < 20 ? ["REC", "MIXING..."] : ["EJECT", "BURP."];

export function preloadCombo() {
  if (typeof Image === "undefined") return;
  ["eat", "chew", "spit", "gulp", "idle-0", "idle-1", "idle-2", "idle-3", "out"].forEach((n) => { const i = new Image(); i.src = `${ART}${n}.webp`; });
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

// play: {id, name, say:[top, text, small], hold}; rest: "idle" | "out" | "empty".
export function ComboStage({ play, rest = "idle", guts = 0, say = null, top = "PLAY", clock = "3:07 AM", clockLabel, clockAlarm = false, movies = [], children, reducedMotion = false, sfx = {}, onDone }) {
  const [f, setF] = useState(-1);            // frame of the current move, -1 = resting
  const [held, setHeld] = useState(null);     // the line stays up a moment after the move
  const doneRef = useRef(onDone); doneRef.current = onDone;
  const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const finish = () => { clear(); setF(-1); setHeld(null); doneRef.current?.(play); };
  useEffect(() => {
    if (!play) return;
    clear();
    const m = MOVES[play.name], hold = play.hold ?? 0;
    if (reducedMotion || !m) {
      setF(-1); setHeld(play.say || null);
      timers.current.push(setTimeout(finish, play.say ? Math.max(1100, hold) : 0));
      return clear;
    }
    const step = (i) => {
      if (i >= m.n) { setF(-1); setHeld(play.say || null); timers.current.push(setTimeout(finish, hold)); return; }
      setF(i);
      const k = m.from + i;
      if (play.name === "eat" || play.name === "burp") { if (k === 0 || k === 8) sfx.clunk?.(); else if (k < 16 && k % 2) sfx.chomp?.(); else if (k === 16) sfx.mix?.(); else if (k === 20) sfx.burp?.(); }
      else if (play.name === "chew") { if (i % 2 === 0) sfx.chomp?.(); }
      else if (play.name === "spit") { if (i === 1) sfx.mix?.(); if (i === 4 || i === 7) sfx.clunk?.(); }
      else if (play.name === "gulp") { if (i < 5 && i % 2 === 0) sfx.chomp?.(); if (i === 6) sfx.burp?.(); }
      timers.current.push(setTimeout(() => step(i + 1), m.ms));
    };
    if (play.name === "eat") setF(0); // while the curtains open, the first movie is already waiting
    timers.current.push(setTimeout(() => step(0), play.delay || 0));
    return clear;
  }, [play?.id]);

  const m = play && f >= 0 ? MOVES[play.name] : null;
  const frame = m ? (m.from + f) % m.of : 0;
  const rough = m && (play.name === "chew" || (m.sheet === "eat" && frame > 0 && frame !== 8) || (play.name === "spit" && f < 4) || (play.name === "gulp" && f < 5));
  const j = rough ? (m.sheet === "eat" && frame === 20 ? [0, 6, -0.8] : JOLT[f % 5]) : [0, 0, 0];
  const line = m && m.sheet === "eat" ? eatLine(frame) : (m && play.say) || held || say;
  const still = rest === "out" ? "out" : rest === "empty" ? null : `idle-${Math.min(3, guts)}`;
  return (
    <div style={{ position: "relative", width: px(402), height: px(1000), margin: "0 auto", transform: `translate(${j[0]}px, ${j[1]}px) rotate(${j[2]}deg)`, transformOrigin: "50% 30%" }}>
      <img src={`${ART}shop.webp`} alt="" aria-hidden="true" draggable="false" fetchpriority="high" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", userSelect: "none", pointerEvents: "none" }} />
      {m?.sheet === "eat" && <span role="status" aria-label="Tape change" className="sr-only">The machine eats two movies.</span>}
      {(m || still) && <div aria-hidden="true" data-combo-move={m ? play.name : "rest"} style={{ position: "absolute", left: 0, top: px(402), width: "100%", height: px(300), pointerEvents: "none",
        backgroundImage: `url(${ART}${m ? m.sheet : still}.webp)`, backgroundRepeat: "no-repeat", backgroundSize: m ? `100% ${m.of * 100}%` : "100% 100%", backgroundPosition: m ? `0 ${m.of > 1 ? frame / (m.of - 1) * 100 : 0}%` : "0 0",
        WebkitMaskImage: "linear-gradient(180deg, transparent 0, #000 4%, #000 86%, transparent 100%)", maskImage: "linear-gradient(180deg, transparent 0, #000 4%, #000 86%, transparent 100%)" }} />}
      {rest === "out" && !m && movies.length === 2 && (<>
        <PenLabel text={movies[0]} x={39.4} y={557.1} w={229.7} h={40} deg={1.25} />
        <PenLabel text={movies[1]} x={36} y={617.5} w={231.7} h={40} deg={-1.85} />
      </>)}
      {/* The screen: 344 x 294 at (29, 99). */}
      <div style={{ position: "absolute", left: px(29), top: px(99), width: px(344), height: px(294), color: "#F4F6FF", fontFamily: VT, textShadow: "0 0 6px rgba(200,215,255,0.55)" }}>
        <div style={{ position: "absolute", left: px(20), right: px(20), top: px(11), display: "flex", justifyContent: "space-between", fontSize: px(21), lineHeight: 1 }}>
          <span aria-hidden="true">{line ? line[0] : top}{(line ? line[0] : top) === "PLAY" ? " ►" : ""}</span>
          <span aria-label={clockLabel} aria-hidden={clockLabel ? undefined : "true"} style={{ ...(clockLabel ? { fontSize: px(32) } : {}), ...(clockAlarm ? { color: "#FFE14A", animation: reducedMotion ? "none" : "comboBlink 1s steps(2) infinite" } : {}) }}>{clock}</span>
        </div>
        <div style={{ position: "absolute", left: px(18), right: px(18), top: px(38), bottom: px(14), display: "flex", flexDirection: "column", justifyContent: "center", opacity: line ? 0 : 1 }}>{children}</div>
        {line && (
          <div role={m?.sheet === "eat" ? undefined : "status"} style={{ position: "absolute", inset: `${px(38)} ${px(14)} ${px(14)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: px(line[1].length > 34 ? 33 : line[1].length > 12 ? 41 : 56), lineHeight: 1.02 }}>
            <span>{line[1]}</span>
            {line[2] && <span style={{ fontSize: px(23), marginTop: px(12), opacity: 0.92 }}>{line[2]}</span>}
          </div>
        )}
        <div aria-hidden="true" style={{ position: "absolute", inset: `0 ${px(3)}`, borderRadius: px(12), pointerEvents: "none", background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.16) 0 1px, rgba(0,0,0,0) 1px 3px)" }} />
        {rough && play.name === "chew" && <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: `${(f * 23) % 80}%`, height: px(26), background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.35), transparent)" }} />}
      </div>
    </div>
  );
}

// The plot, set as large as the screen allows.
export function ComboPlot({ text }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const fit = () => { let n = 28; do { el.style.fontSize = px(n); n -= 0.5; } while (n > 14 && el.offsetHeight > el.parentElement.clientHeight); };
    fit(); let on = true; document.fonts?.ready.then(() => on && fit());
    window.addEventListener("resize", fit);
    return () => { on = false; window.removeEventListener("resize", fit); };
  }, [text]);
  return <p ref={ref} style={{ margin: 0, fontFamily: VT, lineHeight: 1.06, textAlign: "center", letterSpacing: "0.01em" }}>{text}</p>;
}

export function ComboHud({ tape, total, streak, budget }) {
  const small = { fontSize: px(14), lineHeight: 1, opacity: 0.75, letterSpacing: "0.06em" }, big = { fontSize: px(27), lineHeight: 1, whiteSpace: "nowrap" };
  const cell = { display: "flex", flexDirection: "column", alignItems: "center", gap: px(1) };
  return (
    <div style={{ position: "absolute", left: px(58), right: px(12), top: px(9), height: px(48), zIndex: 3, ...VFD, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      <div role="img" aria-label={`Scene ${tape} of ${total}`} style={cell}><span style={small}>TAPE</span><span style={big}>{tape}/{total}</span></div>
      <div aria-label="Studio budget" style={cell}><span aria-hidden="true" style={small}>BUDGET</span>{budget(big)}</div>
      <div aria-label={`Streak: ${streak}`} style={cell}><span aria-hidden="true" style={small}>STREAK</span><span style={{ ...big, fontSize: px(21), paddingTop: px(3) }}>{streak} in a row</span></div>
    </div>
  );
}

const Icon = ({ d, w = 26, h = 18 }) => <svg width={w} height={h} viewBox="0 0 26 18" aria-hidden="true" style={{ display: "block" }}><path d={d} fill="currentColor" /></svg>;
const REW = "M12 1 1 9l11 8zM25 1 14 9l11 8z", FWD = "M1 1l11 8L1 17zM14 1l11 8-11 8z", EJ = "M13 0 25 11H1zM1 14h24v4H1z", EYE = "M13 1C6 1 1 9 1 9s5 8 12 8 12-8 12-8-5-8-12-8zm0 12.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9z";
// Kept outside ComboKeys: a component made inside would be rebuilt on every refresh and lose taps.
const K = ({ b, icon, text, color, grow = 1 }) => (
  <button aria-label={b.label} onClick={b.onClick} disabled={b.disabled} className="combo-key"
    style={{ ...key(color), flex: `${grow} 1 0`, minWidth: 0, height: 58, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: b.disabled ? 0.45 : 1, cursor: b.disabled ? "not-allowed" : "pointer" }}>
    {icon}<span aria-hidden="true" style={{ fontSize: grow > 1 ? 19 : 10.5, lineHeight: 1 }}>{text}</span>
  </button>
);
export function ComboKeys({ rewind, hints, guess, right }) {
  return (
    <div style={{ width: "100%", maxWidth: 402, height: "100%", boxSizing: "border-box", fontFamily: DISPLAY, padding: "14px 14px 0", display: "flex", gap: 9, alignItems: "flex-start" }}>
      {rewind && <K b={rewind} icon={<Icon d={REW} />} text="Rewind" />}
      <K b={hints} icon={<Icon d={EYE} />} text={hints.text} />
      <K b={guess} text="Guess" color="red" grow={2.5} />
      {right && <K b={right} icon={<Icon d={right.back ? FWD : EJ} />} text={right.back ? "Back" : "Skip"} />}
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
  useEffect(() => { const h = (e) => { if (e.key === "Escape") { if (more) setMore(false); else onNext(); } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [more, onNext]);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, display: "flex", justifyContent: "center", alignItems: "flex-end", overflow: "hidden" }}>
      <div ref={box} style={{ width: "min(372px, calc(100vw - 20px))", maxHeight: "100dvh", overflowY: "auto", overflowX: "hidden", boxSizing: "border-box", padding: "20px 20px max(16px, env(safe-area-inset-bottom))", ...PAPER, WebkitMask: TORN, mask: TORN, fontFamily: VT, animation: reducedMotion ? "none" : "comboPrint 0.8s steps(9) both" }}>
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
