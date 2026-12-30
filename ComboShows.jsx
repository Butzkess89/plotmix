// What the machine puts on between tapes (owner direction 2026-12-30: it must feel like a real television
// in 1991. No cartoons, no creatures). Clips are real footage or period-style graphics run through a worn-VHS
// treatment; sources in docs/lab/film/tv.py, tape.py, tvsound.py. The dinosaur toy commercial is the owner's.
import { useState, useEffect, useRef } from "react";

// Snow, drawn small and scaled up so it stays cheap on a phone.
export function Snow({ strength = 1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d"), im = g.createImageData(c.width, c.height), d = new Uint32Array(im.data.buffer);
    let raf, last = 0;
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 50) return; last = t;
      const band = ((t / 9) % (c.height * 1.6)) | 0;
      for (let y = 0; y < c.height; y++) for (let x = 0, k = y * c.width; x < c.width; x++, k++) {
        const v = (Math.random() * (Math.abs(y - band) < 9 ? 255 : 190)) | 0;
        d[k] = (255 << 24) | (v << 16) | (v << 8) | v;
      }
      g.putImageData(im, 0, 0);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} width={220} height={165} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: strength }} />;
}

// A clip on the tube. If it hasn't loaded there is snow, as there would be. Its sound is played separately
// through the game's own sound engine, so the sound switch works and phones allow it.
export function Clip({ name, sfx }) {
  const v = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => { v.current?.play?.()?.catch(() => {}); return sfx?.clip?.(name); }, [name]);
  return (
    <div data-clip={name} aria-hidden="true" style={{ position: "absolute", inset: 0, background: "#070709" }}>
      {!on && <Snow />}
      <video ref={v} src={`/tv/${name}.mp4`} muted playsInline autoPlay preload="auto" disablePictureInPicture onPlaying={() => setOn(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "fill", opacity: on ? 1 : 0 }} />
    </div>
  );
}

const Tube = ({ mode }) => (
  <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: mode === "clear" ? "transparent" : "#050507", overflow: "hidden" }}>
    {mode !== "dark" && mode !== "clear" && <div style={{ position: "absolute", left: "50%", top: "50%", width: "104%", height: "104%", background: mode === "open" ? "radial-gradient(#fff, #7fa4ff 70%, #0046C4)" : "#fff", transform: "translate(-50%,-50%)", animation: mode === "close" ? "crtOff 0.33s steps(6) both" : mode === "open" ? "crtOff 0.3s steps(6) reverse both" : "none", ...(mode === "dot" ? { width: 6, height: 6, borderRadius: "50%", boxShadow: "0 0 14px 5px rgba(170,200,255,.75)" } : {}) }} />}
  </div>
);
function useSteps(list, onStep) {
  const [i, setI] = useState(0);
  useEffect(() => { onStep?.(i); if (i >= list.length - 1) return; const id = setTimeout(() => setI(i + 1), list[i][0]); return () => clearTimeout(id); }, [i]);
  return list[i][1];
}
function PowerOn({ sfx }) { return <Tube mode={useSteps([[480, "dark"], [300, "open"], [0, "clear"]], (i) => i === 1 && sfx.on?.())} />; }
function PunchIn({ sfx }) { return <Tube mode={useSteps([[1700, "dark"], [300, "open"], [0, "clear"]], (i) => i === 1 && sfx.on?.())} />; }
function OffOn({ sfx }) { return <Tube mode={useSteps([[330, "close"], [380, "dot"], [520, "dark"], [300, "open"], [0, "clear"]], (i) => i === 0 ? sfx.off?.() : i === 3 && sfx.on?.())} />; }

const clip = (name) => ({ sfx }) => <Clip name={name} sfx={sfx} />;
export const SHOWS = {
  on: [PowerOn, 850], punch: [PunchIn, 2070], fired: [clip("fired"), 3300], off: [OffOn, 1600], ad: [clip("ad"), 7800], leader: [clip("leader"), 1500], bars: [clip("bars"), 1700], card: [clip("card"), 1700],
  ident: [clip("ident"), 2200], shop: [clip("shop"), 2350], weather: [clip("weather"), 2050], rewind: [clip("rewind"), 1300],
};
const POOL = ["eat", "off", "leader", "bars", "card", "ident", "shop", "weather", "rewind"];

// Picks what is on next: never one of the last three. The commercial is scheduled by the game, once per game.
const recent = [];
export function nextShow() {
  let forced = null; try { forced = JSON.parse(localStorage.getItem("plotmix_force_show")); } catch { /* private mode */ }
  const pool = POOL.filter((k) => !recent.includes(k));
  const k = POOL.includes(forced) || forced === "ad" ? forced : pool[Math.floor(Math.random() * pool.length)];
  recent.unshift(k); recent.length = Math.min(recent.length, 3);
  return k;
}
// Fetch a clip ahead of time so it starts at once.
export function warmShow(k) { if (SHOWS[k] && !["on", "off", "punch"].includes(k)) fetch(`/tv/${k}.mp4`).catch(() => {}); }
if (typeof window !== "undefined") window.__nextShow = nextShow; // lets the tests sample the picker
