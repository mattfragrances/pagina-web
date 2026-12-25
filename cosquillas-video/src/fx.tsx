import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Poppins", url: staticFile("fonts/poppins-latin-500-normal.woff2"), weight: "500" });
loadFont({ family: "Poppins", url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });
export const fontFamily = "Poppins, sans-serif";

export const C = {
  bg1: "#140b2e",
  pink: "#ff5fa2",
  yellow: "#ffd23f",
  cyan: "#3fe0ff",
  green: "#5cf29b",
  red: "#ff4d4d",
  white: "#fff7fb",
  dim: "#c9b8e8",
};

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 con rebote tipo resorte, empezando en `at`. */
export const springIn = (f: number, at: number, dur = 20, damping = 9) =>
  interpolate(f, [at, at + dur], [0, 1], { ...CL, easing: Easing.spring({ damping }) });

/** 0→1 suave entre a y b. */
export const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...CL, easing: ease });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Efecto de sonido sintetizado (public/sfx). */
export const Sfx: React.FC<{ at: number; s: string; v?: number; len?: number }> = ({ at, s, v = 0.45, len = 45 }) => (
  <Sequence from={at} durationInFrames={len} layout="none" name={`sfx ${s}`}>
    <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
  </Sequence>
);

/** Elemento centrado en (x, y). */
export const At: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% -50%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Fondo animado: degradado + burbujas flotantes + puntos. */
export const Bg: React.FC<{ tint: string; tint2?: string; children?: React.ReactNode }> = ({
  tint,
  tint2 = C.bg1,
  children,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${38 + Math.sin(f / 50) * 6}%, ${tint} 0%, ${tint2} 72%)`,
        fontFamily,
        color: C.white,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 3px, transparent 3px)",
          backgroundSize: "60px 60px",
          backgroundPosition: `${f * 0.6}px ${f * 0.9}px`,
        }}
      />
      {new Array(9).fill(0).map((_, i) => {
        const size = 80 + random(`s${i}`) * 220;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`x${i}`) * 1080 + Math.sin(f / 40 + i) * 30,
              top: ((random(`y${i}`) * 2200 - f * (0.6 + random(`v${i}`))) % 2200 + 2200) % 2200 - 150,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.05)",
              filter: "blur(4px)",
            }}
          />
        );
      })}
      {children}
    </AbsoluteFill>
  );
};

/** Cámara: zoom lento + sacudidas en los frames indicados. */
export const Cam: React.FC<{ shakes?: number[]; children: React.ReactNode }> = ({
  shakes = [],
  children,
}) => {
  const f = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  for (const s of shakes) {
    const t = f - s;
    if (t >= 0 && t < 18) {
      const k = (1 - t / 18) * 22;
      dx += Math.sin(t * 2.7) * k;
      dy += Math.cos(t * 3.3) * k;
    }
  }
  return (
    <AbsoluteFill style={{ scale: String(1 + f * 0.00025), translate: `${dx}px ${dy}px` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Título que aparece palabra por palabra. */
export const Title: React.FC<{
  at: number;
  text: string;
  size?: number;
  color?: string;
  accent?: string[];
  accentColor?: string;
  y: number;
  out?: number;
}> = ({ at, text, size = 92, color = C.white, accent = [], accentColor = C.yellow, y, out }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const o = out === undefined ? 1 : 1 - ramp(f, out, out + 10);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 70,
        right: 70,
        textAlign: "center",
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.1,
        opacity: o,
        textShadow: "0 8px 0 rgba(0,0,0,0.25)",
      }}
    >
      {words.map((w, i) => {
        const p = springIn(f, at + i * 4, 18, 10);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: size * 0.25,
              scale: String(p),
              opacity: Math.min(1, p * 2),
              translate: `0 ${(1 - p) * 40}px`,
              color: accent.includes(w) ? accentColor : color,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Estallido de "JA" volando hacia afuera. */
export const LaughBurst: React.FC<{ at: number; x: number; y: number; n?: number }> = ({
  at,
  x,
  y,
  n = 12,
}) => {
  const f = useCurrentFrame();
  const cols = [C.yellow, C.pink, C.cyan, C.green, C.white];
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const start = at + i * 3;
        const t = f - start;
        if (t < 0 || t > 50) return null;
        const ang = random(`a${i}${at}`) * Math.PI * 2;
        const dist = 150 + random(`d${i}${at}`) * 260;
        const p = ramp(f, start, start + 30);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(ang) * dist * p,
              top: y + Math.sin(ang) * dist * p,
              translate: "-50% -50%",
              fontSize: 60 + random(`z${i}`) * 50,
              fontWeight: 800,
              color: cols[i % cols.length],
              rotate: `${(random(`r${i}`) - 0.5) * 60}deg`,
              scale: String(springIn(f, start, 12, 8)),
              opacity: 1 - ramp(f, start + 32, start + 50),
              textShadow: "0 6px 0 rgba(0,0,0,0.3)",
            }}
          >
            JA
          </div>
        );
      })}
    </>
  );
};

/** Destello blanco de pantalla completa. */
export const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 2, at + 14], [0, 0.85, 0], CL);
  return <AbsoluteFill style={{ background: "white", opacity: o, pointerEvents: "none" }} />;
};

/** Etiqueta tipo "chip". */
export const Chip: React.FC<{ children: React.ReactNode; color: string; size?: number }> = ({
  children,
  color,
  size = 46,
}) => (
  <div
    style={{
      background: color,
      color: "#1a0b2e",
      fontWeight: 800,
      fontSize: size,
      padding: `${size * 0.25}px ${size * 0.6}px`,
      borderRadius: 999,
      boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

export type Cue = { from: number; end: number; text: string };

/** Subtítulos tipo karaoke sincronizados con la voz. */
export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const idx = cues.findIndex((c, i) => f >= c.from && f < (cues[i + 1]?.from ?? c.end + 30));
  if (idx === -1) return null;
  const c = cues[idx];
  const words = c.text.split(" ");
  const prog = interpolate(f, [c.from, c.end], [0, words.length], CL);
  const enter = springIn(f, c.from, 12, 12);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1500,
        display: "flex",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div
        style={{
          background: "rgba(10,4,26,0.78)",
          border: "3px solid rgba(255,255,255,0.12)",
          borderRadius: 32,
          padding: "20px 34px",
          fontSize: 50,
          fontWeight: 800,
          lineHeight: 1.25,
          textAlign: "center",
          scale: String(0.9 + 0.1 * enter),
          opacity: enter,
        }}
      >
        {words.map((w, i) => {
          const active = prog >= i && prog < i + 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 9px",
                color: active ? C.yellow : prog > i ? C.white : "rgba(255,255,255,0.45)",
                scale: active ? "1.05" : "1",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
