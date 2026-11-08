import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Poppins", url: staticFile("fonts/poppins-latin-500-normal.woff2"), weight: "500" });
loadFont({ family: "Poppins", url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });

export const fontFamily = "Poppins, 'Noto Color Emoji', sans-serif";

export const C = {
  bg1: "#1b1036",
  bg2: "#3a1460",
  pink: "#ff5fa2",
  yellow: "#ffd23f",
  cyan: "#3fe0ff",
  green: "#5cf29b",
  white: "#fff7fb",
  dim: "#c9b8e8",
};

export const Bg: React.FC<{ children: React.ReactNode; tint?: string }> = ({
  children,
  tint = C.bg2,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 35%, ${tint} 0%, ${C.bg1} 70%)`,
      fontFamily,
      color: C.white,
      alignItems: "center",
      justifyContent: "center",
      padding: "140px 90px",
      textAlign: "center",
    }}
  >
    {children}
  </AbsoluteFill>
);

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Fades + slides in at `delay` frames. */
export const Reveal: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        opacity: interpolate(frame, [delay, delay + 15], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [delay, delay + 20], ["0px 60px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: ease,
        }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Pops in with a spring scale. */
export const Pop: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        scale: interpolate(frame, [delay, delay + 20], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 10 }),
          output: "perceptual-scale",
        }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Constant wiggle, like something being tickled. */
export const Wiggle: React.FC<{
  children: React.ReactNode;
  amount?: number;
  speed?: number;
  style?: React.CSSProperties;
}> = ({ children, amount = 10, speed = 0.6, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ rotate: `${Math.sin(frame * speed) * amount}deg`, ...style }}>
      {children}
    </div>
  );
};

export const H: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({
  children,
  size = 96,
  color = C.white,
}) => (
  <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.1, color }}>{children}</div>
);

export const P: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({
  children,
  size = 52,
  color = C.dim,
}) => (
  <div style={{ fontSize: size, fontWeight: 500, lineHeight: 1.3, color }}>{children}</div>
);

export const Emoji: React.FC<{ children: React.ReactNode; size?: number }> = ({
  children,
  size = 220,
}) => <div style={{ fontSize: size, lineHeight: 1 }}>{children}</div>;

/** Horizontal "tickle intensity" meter. */
export const Meter: React.FC<{
  label: string;
  from: number;
  to: number;
  start: number;
  color: string;
}> = ({ label, from, to, start, color }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + 40], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return (
    <div style={{ width: 860 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 44,
          fontWeight: 800,
          marginBottom: 16,
        }}
      >
        <span>{label}</span>
      </div>
      <div
        style={{
          height: 56,
          borderRadius: 28,
          background: "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${v}%`,
            height: "100%",
            borderRadius: 28,
            background: color,
          }}
        />
      </div>
    </div>
  );
};

export const Col: React.FC<{ children: React.ReactNode; gap?: number }> = ({
  children,
  gap = 50,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {children}
  </div>
);
