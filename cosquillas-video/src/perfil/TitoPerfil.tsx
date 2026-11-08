import React from "react";
import { AbsoluteFill } from "remotion";
import { Tito, type Expr } from "../art";

type Props = {
  readonly bg1: string;
  readonly bg2: string;
  readonly color: string;
  readonly expr: Expr;
};

/** Foto de perfil de Tito. Todo lo importante cabe dentro del recorte circular. */
export const TitoPerfil: React.FC<Props> = ({ bg1, bg2, color, expr }) => {
  const sparkles: [number, number, number][] = [
    [215, 300, 70], [850, 270, 54], [880, 700, 40], [190, 720, 34], [760, 160, 28],
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${bg1} 0%, ${bg2} 75%)`, overflow: "hidden" }}>
      {/* rayos de fondo */}
      <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: "absolute" }}>
        {new Array(16).fill(0).map((_, i) => {
          const a1 = (i / 16) * Math.PI * 2;
          const a2 = a1 + Math.PI / 32;
          const r = 900;
          return (
            <path key={i} d={`M540 520 L${540 + Math.cos(a1) * r} ${520 + Math.sin(a1) * r} L${540 + Math.cos(a2) * r} ${520 + Math.sin(a2) * r} Z`} fill="white" opacity={0.06} />
          );
        })}
        {/* anillo */}
        <circle cx={540} cy={540} r={470} stroke="white" strokeOpacity={0.18} strokeWidth={14} fill="none" strokeDasharray="4 30" strokeLinecap="round" />
        {/* destellos */}
        {sparkles.map(([x, y, s], i) => (
          <path key={i} d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill={i % 2 ? "#3fe0ff" : "#ffd23f"} />
        ))}
        {/* sombra suave detrás del personaje */}
        <circle cx={540} cy={560} r={330} fill="white" opacity={0.08} />
      </svg>
      <div style={{ position: "absolute", left: 540, top: 575, translate: "-50% -50%", rotate: "-4deg" }}>
        <Tito expr={expr} width={640} color={color} arms="up" />
      </div>
    </AbsoluteFill>
  );
};
