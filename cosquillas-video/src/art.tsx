/* Personajes e ilustraciones dibujados en SVG (sin emojis). */
import React from "react";
import { useCurrentFrame } from "remotion";

export type Expr = "neutral" | "smile" | "laugh" | "surprised" | "bored" | "wink" | "yawn" | "sad";

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};

/** Tito: el protagonista, una criatura redonda y expresiva. */
export const Tito: React.FC<{
  expr?: Expr;
  width?: number;
  color?: string;
  laughing?: boolean;
  look?: number;
  arms?: "down" | "up" | "shrug";
  /** 0→1: cantidad de lágrimas */
  tears?: number;
  /** 0→1: apertura del bostezo */
  yawn?: number;
}> = ({ expr = "smile", width = 400, color = "#ff7eb6", laughing = false, look = 0, arms = "down", tears = 0, yawn = 1 }) => {
  const f = useCurrentFrame();
  const dark = shade(color, 0.72);
  const light = shade(color, 1.18);
  const blink = f % 96 > 91 ? 0.12 : 1;
  const breathe = 1 + Math.sin(f / 12) * 0.015;
  const rot = laughing ? Math.sin(f * 1.3) * 6 : Math.sin(f / 30) * 1.5;
  const hop = laughing ? -Math.abs(Math.sin(f * 0.55)) * 22 : 0;
  const squash = laughing ? 1 + Math.sin(f * 1.1) * 0.05 : breathe;

  const armPath = {
    down: ["M70 250 Q25 300 45 350", "M330 250 Q375 300 355 350"],
    up: ["M70 220 Q20 160 40 95", "M330 220 Q380 160 360 95"],
    shrug: ["M70 240 Q15 245 25 175", "M330 240 Q385 245 375 175"],
  }[laughing ? "up" : arms];

  const happyEyes = expr === "laugh";
  const squeeze = expr === "yawn";
  const eye = (cx: number, wink: boolean) => {
    if (squeeze) {
      const sgn = cx < 200 ? 1 : -1;
      return (
        <path
          d={`M${cx - 30 * sgn} ${165} L${cx + 22 * sgn} ${182} L${cx - 30 * sgn} ${198}`}
          stroke="#2a0f2e"
          strokeWidth={11}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    }
    if (happyEyes || wink) {
      return (
        <path
          d={`M${cx - 30} ${190} Q${cx} ${155} ${cx + 30} ${190}`}
          stroke="#2a0f2e"
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    const big = expr === "surprised" ? 1.15 : 1;
    return (
      <g transform={`translate(${cx} 180) scale(${big} ${big * blink})`}>
        <ellipse rx={34} ry={40} fill="white" stroke="#2a0f2e" strokeWidth={5} />
        <circle cx={look * 12} cy={6} r={expr === "surprised" ? 13 : 17} fill="#2a0f2e" />
        <circle cx={look * 12 + 7} cy={-2} r={6} fill="white" />
        {expr === "bored" ? <rect x={-38} y={-44} width={76} height={42} fill={color} /> : null}
        {expr === "bored" ? <line x1={-36} y1={-2} x2={36} y2={-2} stroke="#2a0f2e" strokeWidth={6} /> : null}
      </g>
    );
  };

  const mouth = {
    neutral: <path d="M168 268 L232 268" stroke="#2a0f2e" strokeWidth={10} strokeLinecap="round" />,
    bored: <path d="M172 274 Q200 262 228 274" stroke="#2a0f2e" strokeWidth={10} fill="none" strokeLinecap="round" />,
    smile: <path d="M158 252 Q200 300 242 252" stroke="#2a0f2e" strokeWidth={10} fill="none" strokeLinecap="round" />,
    wink: <path d="M158 252 Q200 300 242 252" stroke="#2a0f2e" strokeWidth={10} fill="none" strokeLinecap="round" />,
    surprised: <ellipse cx={200} cy={275} rx={24} ry={30} fill="#2a0f2e" />,
    sad: <path d="M165 285 Q200 258 235 285" stroke="#2a0f2e" strokeWidth={10} fill="none" strokeLinecap="round" />,
    yawn: (
      <g>
        <ellipse cx={200} cy={290} rx={30 + 22 * yawn} ry={14 + 58 * yawn} fill="#5a1030" stroke="#2a0f2e" strokeWidth={8} />
        <ellipse cx={200} cy={290 + 38 * yawn} rx={14 + 16 * yawn} ry={6 + 10 * yawn} fill="#ff6f8f" />
      </g>
    ),
    laugh: (
      <g>
        <path d="M145 245 Q200 345 255 245 Z" fill="#5a1030" stroke="#2a0f2e" strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={200} cy={300} rx={30} ry={14} fill="#ff6f8f" />
      </g>
    ),
  }[expr];

  return (
    <svg width={width} height={width * 1.1} viewBox="0 0 400 440" style={{ overflow: "visible" }}>
      <ellipse cx={200} cy={420} rx={130 - hop} ry={16} fill="rgba(0,0,0,0.28)" />
      <g transform={`translate(0 ${hop}) rotate(${rot} 200 410) translate(200 410) scale(${1 / squash} ${squash}) translate(-200 -410)`}>
        {armPath.map((d, i) => (
          <path key={i} d={d} stroke={dark} strokeWidth={26} fill="none" strokeLinecap="round" />
        ))}
        <ellipse cx={200} cy={250} rx={150} ry={165} fill={color} stroke={dark} strokeWidth={8} />
        <ellipse cx={200} cy={318} rx={92} ry={78} fill={light} opacity={0.8} />
        <ellipse cx={150} cy={130} rx={40} ry={22} fill="white" opacity={0.25} transform="rotate(-25 150 130)" />
        {eye(145, false)}
        {eye(255, expr === "wink")}
        <ellipse cx={108} cy={245} rx={26} ry={15} fill="#ff3d7f" opacity={0.45} />
        <ellipse cx={292} cy={245} rx={26} ry={15} fill="#ff3d7f" opacity={0.45} />
        {expr === "surprised" ? (
          <>
            <path d="M115 125 Q145 105 175 120" stroke="#2a0f2e" strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M225 120 Q255 105 285 125" stroke="#2a0f2e" strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        ) : null}
        {mouth}
        {tears > 0 ? <Tears amount={tears} /> : null}
        {laughing ? (
          <>
            <path d="M95 185 q-10 25 4 40" stroke="#7fd8ff" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M305 185 q10 25 -4 40" stroke="#7fd8ff" strokeWidth={10} fill="none" strokeLinecap="round" />
          </>
        ) : null}
      </g>
    </svg>
  );
};

/** Mano de dibujos animados con dedos que se mueven. */
export const Hand: React.FC<{
  width?: number;
  skin?: string;
  sleeve?: string;
  wiggle?: number;
  speed?: number;
}> = ({ width = 220, skin = "#ffc48c", sleeve = "#3f7cff", wiggle = 0, speed = 0.9 }) => {
  const f = useCurrentFrame();
  const line = shade(skin, 0.7);
  const fingers = [
    { x: 46, h: 84 },
    { x: 76, h: 100 },
    { x: 106, h: 96 },
    { x: 136, h: 80 },
  ];
  return (
    <svg width={width} height={width * 1.35} viewBox="0 0 200 270" style={{ overflow: "visible" }}>
      {fingers.map((fg, i) => {
        const a = Math.sin(f * speed + i * 1.3) * wiggle;
        return (
          <g key={i} transform={`rotate(${a} ${fg.x + 13} 128)`}>
            <rect x={fg.x} y={128 - fg.h} width={26} height={fg.h + 20} rx={13} fill={skin} stroke={line} strokeWidth={5} />
            <rect x={fg.x + 6} y={128 - fg.h + 6} width={14} height={12} rx={5} fill="white" opacity={0.5} />
          </g>
        );
      })}
      <g transform={`rotate(${-40 + Math.sin(f * speed) * wiggle * 0.5} 50 170)`}>
        <rect x={10} y={150} width={70} height={30} rx={15} fill={skin} stroke={line} strokeWidth={5} />
      </g>
      <rect x={38} y={112} width={130} height={110} rx={48} fill={skin} stroke={line} strokeWidth={5} />
      <rect x={52} y={210} width={102} height={56} rx={14} fill={sleeve} stroke={shade(sleeve, 0.7)} strokeWidth={5} />
    </svg>
  );
};

/** Cerebro con cerebelo resaltable (highlight 0→1). */
export const Brain: React.FC<{ width?: number; highlight?: number; pulse?: boolean }> = ({
  width = 460,
  highlight = 0,
  pulse = false,
}) => {
  const f = useCurrentFrame();
  const glow = highlight * (pulse ? 0.75 + 0.25 * Math.sin(f / 5) : 1);
  const blobs: [number, number, number][] = [
    [150, 175, 88], [235, 130, 98], [335, 145, 92], [395, 215, 68],
    [125, 245, 72], [245, 225, 108], [330, 250, 78],
  ];
  return (
    <svg width={width} height={width * 0.85} viewBox="0 0 500 425" style={{ overflow: "visible" }}>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <path d="M285 300 Q300 360 290 410 L330 410 Q335 350 325 300 Z" fill="#f08bb0" stroke="#c45a86" strokeWidth={6} />
      <ellipse cx={360} cy={330} rx={95} ry={62} fill="#3fe0ff" opacity={glow} filter="url(#glow)" />
      <g>
        <ellipse cx={360} cy={325} rx={78} ry={50} fill={highlight > 0.5 ? "#7eeaff" : "#ffb0c9"} stroke={highlight > 0.5 ? "#1aa7c9" : "#c45a86"} strokeWidth={6} />
        {[-28, -10, 8, 26].map((d) => (
          <path key={d} d={`M${300} ${325 + d} Q360 ${318 + d} ${420} ${325 + d * 0.8}`} stroke={highlight > 0.5 ? "#1aa7c9" : "#d97aa1"} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </g>
      {blobs.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r + 6} fill="#c45a86" />
      ))}
      {blobs.map(([x, y, r], i) => (
        <circle key={`b${i}`} cx={x} cy={y} r={r} fill="#ff9ebd" />
      ))}
      {[
        "M120 160 q30 -30 60 0 t60 0",
        "M210 100 q25 30 55 5 t55 10",
        "M110 240 q35 20 60 -5 t70 15",
        "M240 200 q20 -35 55 -15 t60 -5",
        "M200 290 q35 -25 70 0 t60 -10",
        "M330 190 q20 30 45 10",
      ].map((d, i) => (
        <path key={i} d={d} stroke="#e0668f" strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={190} cy={110} rx={50} ry={20} fill="white" opacity={0.25} transform="rotate(-20 190 110)" />
    </svg>
  );
};

/** Solo el cerebelo (para diagramas). */
export const Cerebellum: React.FC<{ width?: number; glow?: number }> = ({ width = 260, glow = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={width} height={width * 0.7} viewBox="0 0 260 180" style={{ overflow: "visible" }}>
      <defs>
        <filter id="glow2" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <ellipse cx={130} cy={90} rx={120} ry={80} fill="#3fe0ff" opacity={glow * (0.6 + 0.3 * Math.sin(f / 6))} filter="url(#glow2)" />
      <ellipse cx={130} cy={90} rx={110} ry={70} fill="#7eeaff" stroke="#1aa7c9" strokeWidth={7} />
      {[-40, -18, 4, 26, 46].map((d) => (
        <path key={d} d={`M40 ${90 + d} Q130 ${80 + d} 220 ${90 + d * 0.8}`} stroke="#1aa7c9" strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};

/** Pluma. */
export const Feather: React.FC<{ width?: number }> = ({ width = 90 }) => (
  <svg width={width} height={width * 2.4} viewBox="0 0 100 240" style={{ overflow: "visible" }}>
    <path d="M50 235 C 40 160 20 90 55 10 C 95 80 85 160 50 235 Z" fill="#fff4d6" stroke="#c9a86a" strokeWidth={5} />
    <path d="M50 235 Q58 120 55 12" stroke="#a8844a" strokeWidth={5} fill="none" />
    {[50, 80, 110, 140, 170].map((y) => (
      <path key={y} d={`M56 ${y} l22 -14 M54 ${y + 8} l-22 -14`} stroke="#d9bd86" strokeWidth={4} strokeLinecap="round" />
    ))}
  </svg>
);

/** Robot con brazo que sostiene una pluma. armAngle en grados. */
export const Robot: React.FC<{ width?: number; armAngle?: number; active?: boolean }> = ({
  width = 380,
  armAngle = 0,
  active = true,
}) => {
  const f = useCurrentFrame();
  const led = active && f % 20 < 10 ? "#ff4d4d" : "#7a2a2a";
  return (
    <svg width={width} height={width * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
      <ellipse cx={200} cy={485} rx={130} ry={14} fill="rgba(0,0,0,0.28)" />
      <line x1={200} y1={60} x2={200} y2={20} stroke="#4a5a7a" strokeWidth={8} />
      <circle cx={200} cy={18} r={14} fill={led} stroke="#4a5a7a" strokeWidth={5} />
      <g transform={`rotate(${armAngle} 110 300)`}>
        <rect x={-60} y={285} width={175} height={32} rx={16} fill="#a9b9d9" stroke="#4a5a7a" strokeWidth={6} />
        <circle cx={-60} cy={301} r={20} fill="#8fa3c7" stroke="#4a5a7a" strokeWidth={6} />
        <g transform="translate(-75 301) rotate(-110)">
          <g transform="translate(-45 -230)">
            <Feather width={90} />
          </g>
        </g>
      </g>
      <rect x={110} y={250} width={180} height={190} rx={34} fill="#8fa3c7" stroke="#4a5a7a" strokeWidth={8} />
      <circle cx={200} cy={330} r={30} fill="#5d6f94" stroke="#4a5a7a" strokeWidth={6} />
      <circle cx={200} cy={330} r={12} fill={active ? "#5cf29b" : "#3a5a4a"} />
      <rect x={130} y={440} width={40} height={40} rx={10} fill="#5d6f94" />
      <rect x={230} y={440} width={40} height={40} rx={10} fill="#5d6f94" />
      <rect x={80} y={60} width={240} height={175} rx={42} fill="#a9b9d9" stroke="#4a5a7a" strokeWidth={8} />
      <rect x={108} y={88} width={184} height={118} rx={26} fill="#1d2440" />
      <circle cx={160} cy={140} r={18} fill="#3fe0ff" opacity={0.6 + 0.4 * Math.sin(f / 4)} />
      <circle cx={240} cy={140} r={18} fill="#3fe0ff" opacity={0.6 + 0.4 * Math.sin(f / 4)} />
      <path d="M170 182 Q200 196 230 182" stroke="#3fe0ff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Onda animada (para predicción / sensación). */
export const Wave: React.FC<{ color: string; amp: number; phase?: number; width?: number }> = ({
  color,
  amp,
  phase = 0,
  width = 820,
}) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let x = 0; x <= width; x += 10) {
    const y = 60 + Math.sin(x / 45 - f / 6 + phase) * amp * Math.sin((x / width) * Math.PI);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return (
    <svg width={width} height={120} style={{ overflow: "visible" }}>
      <polyline points={pts.join(" ")} stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Perilla de volumen con medidor de barras. level 0→1. */
export const Volume: React.FC<{ level: number }> = ({ level }) => {
  const angle = -135 + 270 * level;
  const bars = 10;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 70 }}>
      <svg width={300} height={300} viewBox="0 0 300 300">
        <circle cx={150} cy={150} r={130} fill="#2a1d4f" stroke="#5c4a94" strokeWidth={10} />
        {new Array(11).fill(0).map((_, i) => {
          const a = ((-135 + 27 * i - 90) * Math.PI) / 180;
          return (
            <line key={i} x1={150 + Math.cos(a) * 112} y1={150 + Math.sin(a) * 112} x2={150 + Math.cos(a) * 126} y2={150 + Math.sin(a) * 126} stroke="#8f7cc9" strokeWidth={6} strokeLinecap="round" />
          );
        })}
        <g transform={`rotate(${angle} 150 150)`}>
          <circle cx={150} cy={150} r={92} fill="#ff5fa2" stroke="#b8326e" strokeWidth={8} />
          <rect x={142} y={66} width={16} height={50} rx={8} fill="white" />
        </g>
      </svg>
      <div style={{ display: "flex", flexDirection: "column-reverse", gap: 10 }}>
        {new Array(bars).fill(0).map((_, i) => {
          const on = i < Math.round(level * bars);
          const col = i > 6 ? "#ff4d4d" : i > 3 ? "#ffd23f" : "#5cf29b";
          return (
            <div key={i} style={{ width: 150, height: 22, borderRadius: 8, background: on ? col : "rgba(255,255,255,0.1)" }} />
          );
        })}
      </div>
    </div>
  );
};

/** Hoja de papel "COPIA". */
export const Paper: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div
    style={{
      width: 170,
      height: 210,
      background: "#fffaf0",
      borderRadius: 16,
      border: `6px solid ${color}`,
      boxShadow: "0 12px 0 rgba(0,0,0,0.25)",
      padding: 20,
      display: "flex",
      flexDirection: "column",
      gap: 12,
    }}
  >
    {[100, 80, 90, 60].map((w, i) => (
      <div key={i} style={{ width: `${w}%`, height: 12, borderRadius: 6, background: "#d8cfe8" }} />
    ))}
    <div style={{ marginTop: 10, color, fontWeight: 800, fontSize: 34, rotate: "-8deg", border: `4px solid ${color}`, borderRadius: 10, textAlign: "center" }}>
      {label}
    </div>
  </div>
);

/** Signo de interrogación dibujado. */
export const QMark: React.FC<{ size?: number; color?: string }> = ({ size = 160, color = "#ffd23f" }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 100 140" style={{ overflow: "visible" }}>
    <path d="M25 40 Q25 10 52 10 Q80 10 80 38 Q80 58 55 68 L52 90" stroke="rgba(0,0,0,0.3)" strokeWidth={20} fill="none" strokeLinecap="round" transform="translate(4 6)" />
    <path d="M25 40 Q25 10 52 10 Q80 10 80 38 Q80 58 55 68 L52 90" stroke={color} strokeWidth={20} fill="none" strokeLinecap="round" />
    <circle cx={52} cy={122} r={12} fill={color} />
  </svg>
);

/** Gran X roja. */
export const BigX: React.FC<{ size?: number }> = ({ size = 260 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M18 18 L82 82 M82 18 L18 82" stroke="rgba(0,0,0,0.3)" strokeWidth={18} strokeLinecap="round" transform="translate(3 4)" />
    <path d="M18 18 L82 82 M82 18 L18 82" stroke="#ff4d4d" strokeWidth={18} strokeLinecap="round" />
  </svg>
);

/** Marca de verificación. */
export const Check: React.FC<{ size?: number; draw?: number }> = ({ size = 140, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#5cf29b" />
    <path d="M28 52 L44 68 L74 34" stroke="#0d3b24" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
  </svg>
);

/** Estrella de "¡SORPRESA!". */
export const Burst: React.FC<{ size?: number; color?: string; children?: React.ReactNode }> = ({
  size = 600,
  color = "#ffd23f",
  children,
}) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let i = 0; i < 28; i++) {
    const r = i % 2 === 0 ? 50 : 36;
    const a = (i / 28) * Math.PI * 2 + f / 60;
    pts.push(`${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`);
  }
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute" }}>
        <polygon points={pts.join(" ")} fill={color} stroke="#b8326e" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
};

/** Reloj/cronómetro con aguja. */
export const Timer: React.FC<{ sweep: number }> = ({ sweep }) => (
  <svg width={160} height={180} viewBox="0 0 100 112">
    <rect x={42} y={0} width={16} height={12} rx={3} fill="#ffd23f" />
    <circle cx={50} cy={62} r={44} fill="#2a1d4f" stroke="#ffd23f" strokeWidth={7} />
    <path d={`M50 62 L50 24 A38 38 0 ${sweep > 0.5 ? 1 : 0} 1 ${50 + Math.sin(sweep * 2 * Math.PI) * 38} ${62 - Math.cos(sweep * 2 * Math.PI) * 38} Z`} fill="#ffd23f" opacity={0.5} />
    <line x1={50} y1={62} x2={50 + Math.sin(sweep * 2 * Math.PI) * 34} y2={62 - Math.cos(sweep * 2 * Math.PI) * 34} stroke="white" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

/** Matraz de laboratorio con burbujas. */
export const Flask: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{ overflow: "visible" }}>
      <path d="M38 8 L38 45 L10 100 Q6 112 20 112 L80 112 Q94 112 90 100 L62 45 L62 8 Z" fill="rgba(255,255,255,0.15)" stroke="white" strokeWidth={5} strokeLinejoin="round" />
      <path d="M22 80 L78 80 L90 100 Q94 110 80 110 L20 110 Q6 110 10 100 Z" fill="#5cf29b" />
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 20) % 60) / 60;
        return <circle key={i} cx={40 + i * 10} cy={100 - t * 80} r={4 + i} fill="#5cf29b" opacity={1 - t} />;
      })}
      <rect x={32} y={2} width={36} height={10} rx={4} fill="white" />
    </svg>
  );
};

/** Lágrimas que se acumulan y caen desde los ojos de Tito (en coordenadas de Tito). */
const Tears: React.FC<{ amount: number }> = ({ amount }) => {
  const f = useCurrentFrame();
  const drops = [0, 1, 2];
  return (
    <g>
      {[145, 255].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={205} rx={40 * Math.min(1, amount * 1.5)} ry={10 * Math.min(1, amount * 1.5)} fill="#7fd8ff" opacity={0.85} />
          {amount > 0.45
            ? drops.map((i) => {
                const t = ((f + i * 14 + cx) % 42) / 42;
                const side = cx < 200 ? -1 : 1;
                return (
                  <path
                    key={i}
                    d="M0 -16 Q12 0 0 12 Q-12 0 0 -16 Z"
                    fill="#7fd8ff"
                    stroke="#3aa8d8"
                    strokeWidth={3}
                    transform={`translate(${cx + side * (30 + t * 20)} ${215 + t * 110}) scale(${1 + amount * 0.4})`}
                    opacity={1 - t * 0.6}
                  />
                );
              })
            : null}
        </g>
      ))}
    </g>
  );
};

/** Gota de agua/lágrima suelta. */
export const Drop: React.FC<{ size?: number; color?: string }> = ({ size = 60, color = "#7fd8ff" }) => (
  <svg width={size} height={size * 1.3} viewBox="-20 -24 40 52" style={{ overflow: "visible" }}>
    <path d="M0 -22 Q18 4 0 24 Q-18 4 0 -22 Z" fill={color} stroke="#3aa8d8" strokeWidth={3} />
    <ellipse cx={-5} cy={6} rx={4} ry={7} fill="white" opacity={0.6} />
  </svg>
);

/**
 * Diagrama del sistema lagrimal de un ojo (vista frontal).
 * gland: 0→1 resalta la glándula; squeeze: 0→1 la aprieta; flow: frame-based gotas;
 * drain: 0→1 qué tan abierto está el desagüe; showDuct muestra el conducto a la nariz.
 */
export const EyeDiagram: React.FC<{
  width?: number;
  gland?: number;
  squeeze?: number;
  drain?: number;
  produce?: number;
  showDuct?: number;
  pool?: number;
}> = ({ width = 900, gland = 0, squeeze = 0, drain = 1, produce = 0.3, showDuct = 1, pool = 0 }) => {
  const f = useCurrentFrame();
  const lid = squeeze * 28;
  const nDrops = Math.round(2 + produce * 6);
  return (
    <svg width={width} height={width * 0.8} viewBox="0 0 900 720" style={{ overflow: "visible" }}>
      <defs>
        <filter id="eglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <clipPath id="eyeclip">
          <path d={`M170 330 Q450 ${120 + lid} 730 330 Q450 ${540 - lid} 170 330 Z`} />
        </clipPath>
      </defs>
      {/* piel */}
      <rect x={20} y={20} width={860} height={680} rx={80} fill="#ffb3cf" />
      {/* ceja */}
      <path d={`M190 ${150 + lid} Q450 ${60 + lid} 720 ${150 + lid}`} stroke="#7a3a55" strokeWidth={34} fill="none" strokeLinecap="round" />
      {/* glándula lagrimal (arriba, hacia afuera) */}
      <ellipse cx={640} cy={215} rx={110} ry={60} fill="#3fe0ff" opacity={gland * 0.7} filter="url(#eglow)" />
      <g transform={`translate(640 215) scale(${1 + squeeze * 0.12} ${1 - squeeze * 0.35}) translate(-640 -215)`}>
        <ellipse cx={640} cy={215} rx={95} ry={48} fill={gland > 0.3 ? "#9ff0ff" : "#ffd0e0"} stroke={gland > 0.3 ? "#1aa7c9" : "#e08aa8"} strokeWidth={6} strokeDasharray={gland > 0.3 ? "0" : "12 10"} />
        {gland > 0.3 ? [600, 640, 680].map((x) => <circle key={x} cx={x} cy={215} r={14} fill="#1aa7c9" opacity={0.5} />) : null}
      </g>
      {/* ojo */}
      <path d={`M170 330 Q450 ${120 + lid} 730 330 Q450 ${540 - lid} 170 330 Z`} fill="white" stroke="#7a3a55" strokeWidth={10} />
      <g clipPath="url(#eyeclip)">
        <circle cx={450} cy={330} r={105} fill="#6b8cff" />
        <circle cx={450} cy={330} r={50} fill="#1d1430" />
        <circle cx={480} cy={300} r={20} fill="white" />
        {/* lágrimas acumuladas */}
        <rect x={150} y={500 - lid - pool * 150} width={600} height={300} fill="#7fd8ff" opacity={0.75} />
      </g>
      {/* gotas que fluyen de la glándula al ojo y del ojo al desagüe */}
      {new Array(nDrops).fill(0).map((_, i) => {
        const t = ((f * (1 + produce) + i * (60 / nDrops)) % 60) / 60;
        // recorrido: glándula (640,250) → por la superficie del ojo → esquina interna (215,345)
        const x = 640 - t * 420;
        const y = 260 + Math.sin(t * Math.PI) * 60 + t * 30;
        return <ellipse key={i} cx={x} cy={y} rx={13} ry={16} fill="#3fb7ff" stroke="white" strokeWidth={3} opacity={produce > 0.05 ? 1 : 0} />;
      })}
      {/* puntos lagrimales y conducto a la nariz */}
      <circle cx={205} cy={345} r={13} fill="#5a1030" />
      <g opacity={showDuct}>
        <path d="M205 360 Q190 470 230 600" stroke="#c45a86" strokeWidth={40} fill="none" strokeLinecap="round" />
        <path d="M205 360 Q190 470 230 600" stroke="#ffd0e0" strokeWidth={22} fill="none" strokeLinecap="round" />
        {drain > 0.05
          ? new Array(3).fill(0).map((_, i) => {
              const t = ((f * drain + i * 20) % 60) / 60;
              const x = 205 - Math.sin(t * Math.PI) * 18 + t * 25;
              const y = 360 + t * 240;
              return <ellipse key={i} cx={x} cy={y} rx={9} ry={12} fill="#3fb7ff" />;
            })
          : null}
        {/* nariz */}
        <path d="M130 560 Q240 520 300 640 Q240 690 150 670" fill="#ff9ebd" stroke="#c45a86" strokeWidth={8} />
        {/* tapón del desagüe */}
        <g opacity={1 - drain}>
          <rect x={170} y={385} width={70} height={30} rx={10} fill="#ff4d4d" stroke="#8a1c1c" strokeWidth={5} />
        </g>
      </g>
    </svg>
  );
};

/** Esponja que se exprime (squeeze 0→1). */
export const Sponge: React.FC<{ width?: number; squeeze?: number }> = ({ width = 300, squeeze = 0 }) => {
  const f = useCurrentFrame();
  const h = 170 * (1 - squeeze * 0.4);
  return (
    <svg width={width} height={width} viewBox="0 0 300 300" style={{ overflow: "visible" }}>
      <rect x={50 - squeeze * 15} y={150 - h / 2} width={200 + squeeze * 30} height={h} rx={30} fill="#ffd23f" stroke="#c99a10" strokeWidth={8} />
      {[[90, 120], [150, 140], [210, 115], [120, 180], [190, 185], [160, 100]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={150 + (y - 150) * (1 - squeeze * 0.4)} r={12} fill="#e8b520" />
      ))}
      {squeeze > 0.2
        ? new Array(5).fill(0).map((_, i) => {
            const t = ((f + i * 9) % 30) / 30;
            return <ellipse key={i} cx={80 + i * 35} cy={150 + h / 2 + t * 110} rx={8} ry={11} fill="#3fb7ff" opacity={1 - t} />;
          })
        : null}
    </svg>
  );
};
