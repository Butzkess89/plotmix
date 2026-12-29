// What the machine puts on between tapes (owner request 2026-12-29: variety, true to old television).
// Everything is drawn here from scratch. Colour bars, a countdown leader and "please stand by" are generic
// broadcast furniture; no station's, studio's or standards body's artwork is copied.
import { useState, useEffect, useRef } from "react";

const VT = "'VT323','Courier New',monospace", DISPLAY = "'Rubik Mono One',sans-serif";
const Fill = ({ children, style }) => <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>{children}</div>;
const Svg = ({ children, bg }) => <svg viewBox="0 0 332 250" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", background: bg }}>{children}</svg>;
// Steps through a list of [ms, value].
function useSteps(list, onStep) {
  const [i, setI] = useState(0);
  useEffect(() => { onStep?.(i); if (i >= list.length - 1) return; const id = setTimeout(() => setI(i + 1), list[i][0]); return () => clearTimeout(id); }, [i]);
  return list[i][1];
}

// Snow, drawn small and scaled up so it stays cheap on a phone.
export function Snow({ strength = 1, tint = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d"), im = g.createImageData(c.width, c.height), d = new Uint32Array(im.data.buffer);
    let raf, last = 0;
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 50) return; last = t;
      const band = ((t / 9) % (c.height * 1.6)) | 0;
      for (let y = 0; y < c.height; y++) for (let x = 0, k = y * c.width; x < c.width; x++, k++) {
        const v = (Math.random() * (Math.abs(y - band) < 7 ? 255 : 190)) | 0;
        d[k] = (255 << 24) | ((tint ? Math.min(255, v + 60) : v) << 16) | (v << 8) | v;
      }
      g.putImageData(im, 0, 0);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [tint]);
  return <canvas ref={ref} width={150} height={112} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: strength, imageRendering: "pixelated" }} />;
}

// A countdown leader the way it looked through a projector: grey stock, crosshair, sweeping hand, dirt, gate weave.
export function Leader({ n, ms = 700 }) {
  return (
    <Fill style={{ background: "#0c0b09" }}>
      <div style={{ position: "absolute", inset: "-3%", animation: "gateWeave 0.33s steps(3) infinite" }}>
        <Svg bg="#B9B3A2">
          <defs><radialGradient id="ldv"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1a1408" stopOpacity=".62" /></radialGradient></defs>
          <g key={n}><circle cx="166" cy="125" r="115" fill="none" stroke="#4b463b" strokeWidth="230" pathLength="100" strokeDasharray="0 100" transform="rotate(-90 166 125)" opacity=".62"><animate attributeName="stroke-dasharray" from="0 100" to="100 0" dur={`${ms}ms`} fill="freeze" /></circle></g>
          <path d="M0 125H332M166 0V250" stroke="#14110c" strokeWidth="1.600" />
          <circle cx="166" cy="125" r="104" fill="none" stroke="#F4F0E2" strokeWidth="3.500" /><circle cx="166" cy="125" r="91" fill="none" stroke="#F4F0E2" strokeWidth="3.500" />
          <text x="166" y="172" textAnchor="middle" fontFamily="Helvetica,Arial,sans-serif" fontWeight="700" fontSize={n ? 138 : 74} fill="#14110c">{n || "GO!"}</text>
          <rect width="332" height="250" fill="url(#ldv)" />
        </Svg>
      </div>
      <div style={{ position: "absolute", inset: 0, animation: "filmDirt 0.6s steps(1) infinite", backgroundImage: "linear-gradient(90deg, transparent 23%, rgba(20,16,8,.55) 23% 23.300%, transparent 23.300% 71%, rgba(255,250,230,.7) 71% 71.250%, transparent 71.250%), radial-gradient(circle at 34% 28%, #17130c 0 2px, transparent 3px), radial-gradient(ellipse at 78% 66%, #17130c 0 3px, transparent 4px), radial-gradient(circle at 12% 80%, #fffbe8 0 1.500px, transparent 2.500px)" }} />
    </Fill>
  );
}
function LeaderShow({ sfx }) { const n = useSteps([[430, 5], [430, 4], [430, 3], [0, 0]], (i) => sfx.beep?.(i === 3)); return n ? <Leader n={n} ms={430} /> : <Fill style={{ background: "#FFFDF2" }} />; }

const BARS = ["#C0C0BE", "#C1C013", "#12BFC0", "#13C012", "#C011BF", "#C01112", "#1213BF"];
function BarsShow({ sfx }) {
  useEffect(() => { sfx.tone?.(); }, []);
  return (
    <Fill><Svg bg="#000">
      {BARS.map((c, i) => <rect key={c} x={i * 47.500} y="0" width="48" height="186" fill={c} />)}
      {[...BARS].reverse().map((c, i) => <rect key={c} x={i * 47.500} y="186" width="48" height="16" fill={i % 2 ? "#101010" : c} />)}
      {["#0b0b0b", "#3a3a3a", "#6b6b6b", "#a0a0a0", "#e8e8e8"].map((c, i) => <rect key={c} x={i * 66.500} y="202" width="67" height="48" fill={c} />)}
      <rect x="46" y="76" width="240" height="70" fill="#050505" />
      <text x="166" y="105" textAnchor="middle" fontFamily={VT} fontSize="33" fill="#F4F6FF">SORRY.</text><text x="166" y="134" textAnchor="middle" fontFamily={VT} fontSize="33" fill="#F4F6FF">STILL CHEWING.</text>
    </Svg></Fill>
  );
}

// Our own test card. In the middle, where a station would put its pride and joy: a goose.
function StandbyShow({ sfx }) {
  useEffect(() => { sfx.tone?.(true); }, []);
  const ink = "#16160F";
  const Dial = ({ x, y, r = 25 }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#C9C8BC" stroke={ink} strokeWidth="2.500" />{[0, 45, 90, 135].map((a) => <path key={a} d={`M-2 ${-r}L2 ${-r}L.6 0L2 ${r}L-2 ${r}L-.6 0Z`} fill={ink} transform={`rotate(${a})`} />)}<circle r={r * .32} fill="#C9C8BC" stroke={ink} strokeWidth="2" /></g>;
  return (
    <Fill><Svg bg="#C9C8BC">
      <path d={Array.from({ length: 9 }, (_, i) => `M${33 * (i + 1)} 0V250`).join("") + Array.from({ length: 7 }, (_, i) => `M0 ${31 * (i + 1)}H332`).join("")} stroke={ink} strokeWidth=".8" opacity=".5" />
      <circle cx="166" cy="125" r="112" fill="#C9C8BC" stroke={ink} strokeWidth="4" />
      {[[34, 34], [298, 34], [34, 216], [298, 216]].map(([x, y]) => <Dial key={`${x}${y}`} x={x} y={y} />)}
      {[0, 60, 120].map((a) => <path key={a} d="M154 18L178 18L168 125L178 232L154 232L164 125Z" fill={ink} opacity=".85" transform={`rotate(${a + 30} 166 125)`} />)}
      <circle cx="166" cy="104" r="52" fill="#E4E3D8" stroke={ink} strokeWidth="3" />
      {/* the goose */}
      <path d="M150 153C132 152 128 132 140 124C150 117 158 120 160 108C161 98 156 92 158 80C160 66 176 62 184 70C190 76 188 86 184 92C179 100 180 108 184 118C190 134 180 153 166 153Z" fill="#F8F7F0" stroke={ink} strokeWidth="3" /><path d="M186 74L207 80L186 86Z" fill={ink} /><circle cx="176" cy="76" r="3.200" fill={ink} /><path d="M168 68L180 70" stroke={ink} strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={121 + i * 8} y={206 - 0 + i * 4} width={90 - i * 16} height="2" fill={ink} />)}
      <rect x="0" y="160" width="332" height="38" fill="#0B0B08" /><text x="166" y="189" textAnchor="middle" fontFamily={DISPLAY} fontSize="24" fill="#F8F7F0">PLEASE STAND BY</text>
    </Svg></Fill>
  );
}

// Flicking through the channels. All of these shows are invented.
const CHANNELS = [
  ["02", "#7A1230", "LINDA. NO."], ["09", "#0D5A3A", "KNIVES. SO MANY KNIVES."], ["13", "#9A6A08", "TOMORROW: STILL TUESDAY."], ["27", "#221A5C", "TONIGHT: A MAN LOOKS AT A DOOR."],
  ["31", "#103E5E", "GOOSE COURT RETURNS."], ["44", "#5C1A4E", "CALL NOW. PLEASE. ANYONE."], ["58", "#3A3A12", "LIVE: PAINT."], ["66", "#5A2408", "HE WAS HER DENTIST. AND HER SON."],
];
function SurfShow({ sfx }) {
  const [pick] = useState(() => [...CHANNELS].sort(() => Math.random() - 0.5).slice(0, 3));
  const s = useSteps([[90, null], [500, pick[0]], [90, null], [500, pick[1]], [90, null], [620, pick[2]], [0, null]], (i) => i % 2 === 0 && sfx.click?.());
  if (!s) return <Fill><Snow /></Fill>;
  return <Fill style={{ background: `radial-gradient(ellipse at 50% 40%, ${s[1]}, #060408 130%)`, fontFamily: VT, color: "#F6F1DE" }}><div style={{ position: "absolute", right: "7%", top: "5%", fontSize: "1.900em", color: "#7DFF8A" }}>CH {s[0]}</div><div style={{ position: "absolute", inset: "0 8%", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: "2.500em", lineHeight: 1 }}>{s[2]}</div></Fill>;
}
function RewindShow({ sfx }) {
  useEffect(() => { sfx.whirr?.(); }, []);
  return <Fill style={{ background: "#101426", fontFamily: VT, color: "#fff" }}><div style={{ position: "absolute", inset: "-20% 0", background: "repeating-linear-gradient(180deg, #5C7FD6 0 7px, #20305E 7px 15px, #B4508E 15px 19px, #14182C 19px 34px, #C9B04E 34px 37px, #20305E 37px 52px)", filter: "blur(1px)", animation: "ffRun 0.24s steps(4) infinite" }} />{[18, 52, 81].map((y, i) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: "7%", background: "repeating-linear-gradient(90deg, rgba(255,255,255,.9) 0 3px, transparent 3px 11px, rgba(255,255,255,.5) 11px 13px, transparent 13px 29px)", animation: `ffRun 0.${3 + i}s steps(3) infinite` }} />)}<div style={{ position: "absolute", left: "7%", top: "5%", fontSize: "2em", textShadow: "0 2px 0 #000" }}>◄◄ REWIND</div><div style={{ position: "absolute", left: "7%", right: "7%", bottom: "8%", fontSize: "1.500em", textShadow: "0 2px 0 #000" }}>SOMEBODY HAS TO.</div></Fill>;
}
function OffShow({ sfx }) {
  const s = useSteps([[330, "shrink"], [560, "dot"], [650, "say"], [0, "say"]], (i) => i === 0 && sfx.off?.());
  return <Fill style={{ background: "#040406", color: "#D5DBF2", fontFamily: VT }}>{s === "say" ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.600em" }}>JUST RESTING.</div> : <div style={{ position: "absolute", left: "50%", top: "50%", width: "100%", height: "100%", background: "#fff", borderRadius: 4, animation: s === "shrink" ? "crtOff 0.33s steps(6) both" : "none", ...(s === "dot" ? { width: 7, height: 7, borderRadius: "50%", boxShadow: "0 0 16px 6px rgba(170,200,255,.8)" } : {}), transform: "translate(-50%,-50%)" }} />}</Fill>;
}
function HoldShow({ sfx }) {
  useEffect(() => { sfx.whirr?.(); }, []);
  return <Fill style={{ background: "#0046C4", fontFamily: VT, color: "#D5DBF2" }}><div style={{ position: "absolute", left: 0, right: 0, height: "300%", animation: "vHold 0.75s steps(9) 2 both" }}>{[0, 1, 2].map((i) => <div key={i} style={{ height: "33.340%", borderBottom: "16px solid #05060C", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3em" }}>WHOOOOPS.</div>)}</div></Fill>;
}
export const SHOWS = { leader: [LeaderShow, 1500], bars: [BarsShow, 1400], standby: [StandbyShow, 1500], surf: [SurfShow, 1900], rewind: [RewindShow, 1250], off: [OffShow, 1600], hold: [HoldShow, 1500] };

// Picks what is on next: never one of the last three.
const recent = [];
export function nextShow() {
  let forced = null; try { forced = JSON.parse(localStorage.getItem("plotmix_force_show")); } catch { /* private mode */ }
  const all = ["eat", ...Object.keys(SHOWS)], pool = all.filter((k) => !recent.includes(k));
  const k = all.includes(forced) ? forced : pool[Math.floor(Math.random() * pool.length)];
  recent.unshift(k); recent.length = Math.min(recent.length, 3);
  return k;
}
if (typeof window !== "undefined") window.__nextShow = nextShow; // lets the tests sample the picker
