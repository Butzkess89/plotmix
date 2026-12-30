// THE NIGHT SHIFT (owner decision 2026-12-30): your first night alone in a video shop, 1991. The TV on the
// counter eats the tapes and only gives back what you can name. Doors open at 8. This file holds the parts
// that tell that story: the time card, the plastic dinosaurs, the result on the TV, the back of the box and
// the pay slip. Every object here is something a clerk could touch. Rules and scoring live in PlotMix.jsx.
import { useState, useEffect, useRef } from "react";
import { px, VT, PEN, key, DECK_H, Neon } from "./Combo.jsx";

const ART = "/combo/";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

// The shop clock: punched in at 3:07, a tape about every half hour, doors at 8.
export function shopClock(i) { const m = 3 * 60 + 7 + i * 29; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} AM`; }

/* ---------- As seen on TV: what the commercials have left on your counter ---------- */
const LS_TOYS = "plotmix_toys";
export const loadToys = () => ({ rex: false, tri: false, ...read(LS_TOYS, {}) });
export function winToy(id) { const t = loadToys(); if (t[id]) return false; write(LS_TOYS, { ...t, [id]: true }); return true; }

// Where the green one stands. He is never seen moving: only ever found somewhere else.
// [centre x, feet y, height, facing (1 = right), lean in degrees]
const TALL = [[338, 566, 118, -1, 0], [122, 134, 84, 1, 0], [330, 562, 114, 1, 0], [214, 134, 84, -1, 0], [128, 140, 84, -1, 90], [330, 566, 150, -1, 0], [60, 134, 84, 1, 0]];
const SHORT = [[338, 566, 118, -1, 0], [330, 562, 114, 1, 0], [330, 566, 148, -1, 0], [330, 566, 148, 1, 0]];
function Toy({ id, x, y, h, face, lean, fight }) {
  const w = h * (id === "rex" ? 389 / 400 : 432 / 250);
  return (
    <div data-toy={id} style={{ position: "absolute", left: px(x - w / 2), top: px(y - h), width: px(w), height: px(h) }}>
      <div style={{ position: "absolute", left: "6%", right: "6%", bottom: px(-4), height: px(10), background: "radial-gradient(closest-side, rgba(0,0,0,0.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "55% 100%", animation: fight ? `toyFight${id === "rex" ? "A" : "B"} 0.72s steps(1) infinite` : "none" }}>
        <img src={`${ART}${id}.webp`} alt="" draggable="false" style={{ display: "block", width: "100%", height: "100%", transformOrigin: lean > 45 ? "50% 50%" : "50% 92%", transform: `scaleX(${face * (id === "tri" ? -1 : 1)}) rotate(${lean}deg)` }} />
      </div>
    </div>
  );
}
export function Toys({ step = 0, cropped = false, prize = false, tapesOut = false, fighting = false, reducedMotion = false, hide = false }) {
  const [own, setOwn] = useState(loadToys);
  useEffect(() => { setOwn(loadToys()); }, [step, hide]);
  if (hide || !own.rex) return null;
  const spots = cropped ? SHORT : TALL;
  let s = spots[step % spots.length];
  if (prize) s = cropped ? null : TALL[1]; // the trophy stands where he would
  const fight = fighting && own.tri && !prize;
  if (fight) s = [338, 566, 118, -1, 0];
  const tri = !own.tri || tapesOut ? null : fight ? [222, 566, 74, 1, 0] : cropped ? null : [step % 3 === 1 ? 250 : 176, 134, 46, step % 2 ? 1 : -1, 0];
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {tri && Math.abs(tri[0] - (s?.[0] ?? 999)) > 60 && <Toy id="tri" x={tri[0]} y={tri[1]} h={tri[2]} face={tri[3]} lean={tri[4]} fight={fight && !reducedMotion} />}
      {s && <Toy id="rex" x={s[0]} y={s[1]} h={s[2]} face={s[3]} lean={s[4]} fight={fight && !reducedMotion} />}
    </div>
  );
}

// The clock nobody has ever set.
export function VcrClock({ right = null }) {
  return <div aria-hidden="true" style={{ position: "absolute", left: px(306), top: px(449), width: px(64), height: px(16), background: "#020605", borderRadius: 2, boxShadow: "inset 0 0 3px #000, 0 1px 0 rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: VT, fontSize: px(17), lineHeight: 1, letterSpacing: "0.08em", color: "#6BFFE2", textShadow: "0 0 6px rgba(60,255,225,0.9)" }}><span style={{ animation: right ? "none" : "comboBlink2 1.1s steps(1) infinite" }}>{right || "12:00"}</span></div>;
}

/* ---------- Punching in ---------- */
export function TimeCard({ sfx, shift = 1 }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const id = setTimeout(() => { setOn(true); sfx.clunk?.(); }, 620); return () => clearTimeout(id); }, []);
  const d = new Date(), day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  const rule = { borderTop: "1.500px solid #9C6B4A" };
  return (
    <div data-timecard="" role="status" aria-label="You punch in at 3:07 AM" style={{ position: "fixed", inset: 0, zIndex: 320, pointerEvents: "none", display: "flex", justifyContent: "center", alignItems: "center", background: "rgba(0,0,0,0.35)" }}>
      <div style={{ width: 236, height: 372, boxSizing: "border-box", padding: "16px 16px", background: "linear-gradient(90deg, rgba(0,0,0,0.10), transparent 8%, transparent 92%, rgba(0,0,0,0.12)), #E9D3A2", borderRadius: "4px 16px 4px 4px", boxShadow: "0 24px 50px rgba(0,0,0,0.85), inset 0 0 40px rgba(140,90,30,0.25)", color: "#6B3A20", fontFamily: VT, animation: "cardIn 0.4s steps(5) both, cardPunch 0.14s 0.62s steps(2), cardOut 0.3s 1.4s steps(4) forwards" }}>
        <div style={{ fontSize: 30, lineHeight: 1, textAlign: "center" }}>TIME CARD</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, lineHeight: 1, marginTop: 12 }}><span>NAME</span><span>SHIFT {shift}</span></div>
        <div style={{ fontFamily: PEN, fontSize: 27, lineHeight: 1, color: "#1B2A63", padding: "6px 0 7px", transform: "rotate(-2deg)" }}>TRAINEE</div>
        <div style={{ ...rule, display: "grid", gridTemplateColumns: "1fr 1fr", fontSize: 19, lineHeight: 1, textAlign: "center" }}><span style={{ padding: "6px 0", borderRight: "1.500px solid #9C6B4A" }}>IN</span><span style={{ padding: "6px 0" }}>OUT</span></div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ ...rule, display: "grid", gridTemplateColumns: "1fr 1fr", height: 44, position: "relative" }}><span style={{ borderRight: "1.500px solid #9C6B4A" }} />
          {i === 0 && on && <span style={{ position: "absolute", left: 1, top: 7, width: 101, fontSize: 20, lineHeight: 0.92, textAlign: "center", color: "#B01426", fontWeight: 700, transform: "rotate(-3deg)" }}>{day}<br />3:07 AM</span>}</div>)}
        <div style={{ ...rule, fontSize: 16, lineHeight: 1.05, paddingTop: 7, textAlign: "center" }}>TONIGHT'S PAY: $100<br />BREAKAGES COME OUT OF IT.</div>
      </div>
    </div>
  );
}

/* ---------- The result, on the TV ---------- */
const Spine = ({ s, i }) => <span style={{ width: "0.500em", height: "1em", boxSizing: "border-box", background: s === "check" ? "#EAF0FF" : "transparent", border: `1.500px ${s === "x" ? "dashed" : "solid"} rgba(211,218,244,${s ? 0.95 : 0.35})`, position: "relative", ...(s === "check" ? { boxShadow: "inset 0 -0.250em 0 #0046C4, inset 0 -0.360em 0 #EAF0FF", transform: i % 4 === 3 ? "rotate(-4deg)" : "none" } : {}) }} />;
export function Shelf({ dots, size = 20 }) {
  const n = dots.filter((d) => d === "check").length;
  return <div role="img" aria-label="Card results" data-shelf={n} style={{ display: "inline-flex", alignItems: "flex-end", gap: 3, fontSize: px(size), lineHeight: 1, borderBottom: "2px solid currentColor", padding: "0 3px 1px" }}>{dots.map((d, i) => <Spine key={i} s={d} i={i} />)}</div>;
}
export function ResultScreen({ title, headline, sub, rows, dots, big }) {
  return (
    <div role="status" aria-label="Result" style={{ position: "absolute", inset: `${px(34)} ${px(16)} ${px(12)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", textAlign: "center" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: px(5), minHeight: 0 }}>
        {title && <div style={{ fontSize: px(title.length > 44 ? 19 : title.length > 30 ? 22 : 27), lineHeight: 0.98, color: "#FFE98A", textTransform: "uppercase" }}>{title}</div>}
        <div style={{ fontSize: px(big ? 48 : title ? 27 : 38), lineHeight: 1 }}>{headline}</div>
        {sub && <div style={{ fontSize: px(19), lineHeight: 1.02, opacity: 0.94 }}>{sub}</div>}
      </div>
      <div style={{ width: "100%", fontSize: px(20), lineHeight: 1.05 }}>
        {rows.map((r) => <div key={r.a} style={{ display: "flex", justifyContent: "space-between", gap: 8, ...(r.strong ? { color: "#8CFFB0" } : {}) }}><span>{r.a}</span><span aria-label={r.label}>{r.b}</span></div>)}
      </div>
      {dots && <div style={{ marginTop: px(5) }}><Shelf dots={dots} /></div>}
    </div>
  );
}

// "Which came out first?": you put the two boxes back on the shelf, oldest first, by touching them.
const LABELS = [[4.7, 553.3, 216.3, 36.8, 1.7], [5, 610.5, 219.8, 36.5, -2.4]];
export function ShelveIt({ bonus, onPick }) {
  const a = bonus.answer;
  return (
    <div role="group" aria-label="Which came first?" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {bonus.films.map((film, i) => {
        const [x, y, w, h, deg] = LABELS[i], older = bonus.years[i] < bonus.years[1 - i];
        return (
          <button key={i} onClick={() => onPick?.(i)} disabled={!!a} aria-label={`${film} came first`} className="tape-pick" style={{ position: "absolute", left: px(x - 4), top: px(y - 8), width: px(w + 16), height: px(h + 16), padding: 0, background: "transparent", border: 0, borderRadius: 6, transformOrigin: "0 0", transform: `rotate(${deg}deg)`, pointerEvents: "auto", cursor: a ? "default" : "pointer", touchAction: "manipulation", outlineOffset: 2, ...(a ? {} : { boxShadow: "0 0 0 2px rgba(255,233,138,0.9), 0 0 16px 2px rgba(255,220,90,0.55)", animation: "pickMe 1.2s steps(6) infinite" }) }}>
            {a && <span style={{ position: "absolute", right: px(-34), top: px(6), padding: "2px 7px", background: older ? "#FF7A1A" : "#EFE6C8", color: "#17131C", fontFamily: VT, fontSize: px(23), lineHeight: 1, borderRadius: 3, transform: "rotate(6deg)", boxShadow: "0 3px 6px rgba(0,0,0,0.6)" }}>{bonus.years[i]}</span>}
          </button>
        );
      })}
    </div>
  );
}

// The deck once a tape is finished: the machine's own keys, freshly labelled.
const DECKS = { f: [["box", 14, 150], ["next", 176, 212]], g: [["next", 14, 374]], h: [["box", 14, 150], ["next", 176, 212]], i: [["next", 14, 374]], j: [["home", 14, 82], ["share", 108, 104], ["again", 224, 164]] };
export function NightDeck({ art, keys, message, status, reducedMotion }) {
  // Taps only count once the tapes have stopped moving.
  const [ready, setReady] = useState(!!reducedMotion);
  useEffect(() => { if (ready) return; const id = setTimeout(() => setReady(true), 650); return () => clearTimeout(id); }, []);
  return (
    <div style={{ position: "relative", width: px(402), height: px(DECK_H), margin: "0 auto", backgroundImage: `url(${ART}deck-${art}.webp)`, backgroundSize: "100% 100%", boxShadow: "0 -10px 24px rgba(0,0,0,0.7)", pointerEvents: ready ? "auto" : "none" }}>
      <div {...(status ? { role: "status", "aria-label": status } : {})} style={{ position: "absolute", left: px(24), right: px(24), top: px(15), height: px(45), display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: VT, fontSize: px(String(message).length > 34 ? 19 : 24), lineHeight: 0.95, color: "#7FF5E4", textShadow: "0 0 7px rgba(60,255,225,0.75)" }}>{message}</div>
      {DECKS[art].map(([n, x, w]) => <button key={n} className="deck-key" aria-label={keys[n].label} onClick={keys[n].onClick} style={{ position: "absolute", left: px(x), top: px(74), width: px(w), height: px(66), padding: 0, border: 0, borderRadius: 7, background: "transparent", cursor: "pointer", touchAction: "manipulation" }} />)}
    </div>
  );
}

// The connection between the two movies is printed on the back of the box, where it always was.
export function BackOfBox({ title, text, onClose, reducedMotion }) {
  useEffect(() => { const h = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", h, true); return () => window.removeEventListener("keydown", h, true); }, []);
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 380, background: "rgba(2,4,8,0.78)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div role="dialog" aria-label="The Connection" style={{ width: "min(312px, 100%)", maxHeight: "94dvh", overflowY: "auto", boxSizing: "border-box", padding: "16px 18px 14px", color: "#F6EBD0", borderRadius: 5, background: "linear-gradient(100deg, rgba(255,255,255,0.13) 0 7%, transparent 7.500% 30%, rgba(255,255,255,0.05) 42%, transparent 55%), linear-gradient(180deg,#1C0F3A,#3B1144 48%,#0B4A55)", boxShadow: "0 0 0 7px #0C0B0E, 0 0 0 8px #37333A, 0 30px 60px #000", animation: reducedMotion ? "none" : "boxFlip 0.36s steps(5) both" }}>
        <div style={{ fontFamily: "'Rubik Mono One',sans-serif", fontSize: title.length > 30 ? 15 : 19, lineHeight: 1.12, textTransform: "uppercase", color: "#FFD24A", overflowWrap: "anywhere" }}>{title}</div>
        <div style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontStyle: "italic", fontSize: 14, margin: "7px 0 10px", color: "#FF8FC0" }}>Two movies. One box. Here's why.</div>
        <p style={{ margin: 0, fontFamily: "'Outfit',sans-serif", fontWeight: 500, fontSize: 15.500, lineHeight: 1.42 }}>{text}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 10, margin: "14px 0 12px", fontFamily: VT, fontSize: 16, lineHeight: 1 }}>
          <span>COLOR · SOME SOUND<br />MAY CONTAIN TEETH MARKS</span>
          <span aria-hidden="true" style={{ flex: "none", width: 78, height: 40, border: "4px solid #fff", background: "repeating-linear-gradient(90deg,#111 0 2px,#fff 2px 3px,#111 3px 4px,#fff 4px 7px,#111 7px 10px,#fff 10px 11px)" }} />
        </div>
        <div style={{ fontFamily: "'Rubik Mono One',sans-serif" }}><button onClick={onClose} style={{ ...key("cream"), width: "100%", height: 46, fontSize: 13 }}>Put it back</button></div>
      </div>
    </div>
  );
}

/* ---------- 8:00 AM ---------- */
const INK = "#28241F";
const PAPER = "linear-gradient(180deg,#FBF8EC,#F1ECDA)";
const Dash = () => <div aria-hidden="true" style={{ borderTop: "2px dashed #A39B86", margin: "12px 0" }} />;
const Line = ({ a, b, big, label }) => <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: big ? 29 : 21, lineHeight: 1.12 }}><span>{a}</span><span aria-label={label}>{b}</span></div>;
export function PaySlip({ children, screen, clock = "8:00 AM", vcr, night, step, deck, neon, reducedMotion }) {
  const crop = typeof window === "undefined" ? 0 : Math.round(Math.min(118, Math.max(0, 874 - window.innerHeight / (Math.min(402, window.innerWidth) / 402))));
  return (
    <div style={{ position: "relative", minHeight: "100dvh", background: night ? "#0A1416" : "#4A3036", overflowX: "clip" }}>
      <div style={{ position: "relative", width: px(402), margin: `${px(-crop)} auto 0`, paddingBottom: `calc(${px(DECK_H + 26)} + env(safe-area-inset-bottom, 0px))` }}>
        <img src={`${ART}${night ? "shop" : "morning"}.webp`} alt="" aria-hidden="true" draggable="false" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: px(960), display: "block" }} />
        <div style={{ position: "absolute", left: px(35), top: px(164), width: px(332), height: px(250), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: VT, color: "#E3E9FF", textShadow: "0 0 7px rgba(175,195,255,0.55)", padding: `0 ${px(22)}`, boxSizing: "border-box", borderRadius: px(12), backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 3px)" }}>
          <div aria-hidden="true" style={{ position: "absolute", left: px(24), right: px(24), top: px(17), display: "flex", justifyContent: "space-between", fontSize: px(19), lineHeight: 1 }}><span>STOP</span><span>{clock}</span></div>
          <div style={{ fontSize: px(44), lineHeight: 1 }}>{screen[0]}</div>
          <div style={{ fontSize: px(24), lineHeight: 1.05, marginTop: px(8) }}>{screen[1]}</div>
        </div>
        {neon && <Neon color={neon} />}
        <VcrClock right={vcr} />
        <Toys step={step} cropped={false} reducedMotion={reducedMotion} />
        {/* It prints out of the tape slot, and comes towards you across the counter. */}
        <div style={{ position: "relative", paddingTop: px(492), overflow: "hidden" }}>
          <div style={{ animation: reducedMotion ? "none" : "slipPrint 1.500s steps(16) both" }}>
            <div aria-hidden="true" style={{ width: px(364), height: px(64), margin: "0 auto", background: `linear-gradient(180deg, rgba(0,0,0,0.75), rgba(0,0,0,0.05) 45%), ${PAPER}`, clipPath: "polygon(16% 0, 72% 0, 100% 100%, 0 100%)" }} />
            <div role="region" aria-label="Pay slip" style={{ width: px(364), boxSizing: "border-box", margin: "-1px auto 0", padding: `0 ${px(20)} ${px(26)}`, background: PAPER, color: INK, fontFamily: VT, boxShadow: "0 26px 40px rgba(0,0,0,0.55)", clipPath: "polygon(0 0,100% 0,100% calc(100% - 7px),95% 100%,90% calc(100% - 7px),85% 100%,80% calc(100% - 7px),75% 100%,70% calc(100% - 7px),65% 100%,60% calc(100% - 7px),55% 100%,50% calc(100% - 7px),45% 100%,40% calc(100% - 7px),35% 100%,30% calc(100% - 7px),25% 100%,20% calc(100% - 7px),15% 100%,10% calc(100% - 7px),5% 100%,0 calc(100% - 7px))" }}>{children}</div>
          </div>
        </div>
      </div>
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 60, background: "#0A0A0C", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>{deck}</div>
    </div>
  );
}
export { Dash, Line };
