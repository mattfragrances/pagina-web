import React from "react";
import { AbsoluteFill } from "remotion";
import { Hand, Tito } from "../art";
import { C, fontFamily } from "../fx";

/**
 * Portada 1080x1920 para Reels/TikTok/Shorts.
 * Lo importante queda dentro del recorte 3:4 de la cuadrícula de perfil (y 240–1680).
 */
export const PortadaCosquillas: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 58%, #7a2fd0 0%, #1b0b3a 70%)", fontFamily, color: C.white, overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {new Array(18).fill(0).map((_, i) => {
        const a1 = (i / 18) * Math.PI * 2;
        const a2 = a1 + Math.PI / 36;
        return <path key={i} d={`M540 1130 L${540 + Math.cos(a1) * 1500} ${1130 + Math.sin(a1) * 1500} L${540 + Math.cos(a2) * 1500} ${1130 + Math.sin(a2) * 1500} Z`} fill="white" opacity={0.06} />;
      })}
      {([[150, 860, 50, C.yellow], [930, 820, 40, C.cyan], [900, 1460, 34, C.yellow], [170, 1420, 30, C.cyan]] as const).map(([x, y, s, col], i) => (
        <path key={i} d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill={col} />
      ))}
    </svg>

    <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", fontWeight: 800, lineHeight: 1.02, textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>
      <div style={{ fontSize: 96 }}>¿Por qué</div>
      <div style={{ fontSize: 170, color: C.pink, rotate: "-3deg", margin: "6px 0" }}>NO</div>
      <div style={{ fontSize: 96 }}>puedes hacerte</div>
      <div style={{ fontSize: 124, color: C.yellow }}>cosquillas?</div>
    </div>

    <div style={{ position: "absolute", left: 500, top: 1180, translate: "-50% -50%", rotate: "-5deg" }}>
      <Tito expr="laugh" width={520} arms="up" />
    </div>
    {/* mano de otra persona haciéndole cosquillas */}
    <div style={{ position: "absolute", left: 830, top: 1300, translate: "-50% -50%", rotate: "-55deg" }}>
      <Hand width={220} skin="#ffc48c" sleeve="#3f7cff" wiggle={0} />
    </div>
    {/* "JA" alrededor */}
    {([[230, 990, -20, C.yellow, 90], [800, 960, 15, C.cyan, 80], [180, 1260, -10, C.green, 64], [700, 860, 8, C.pink, 60]] as const).map(([x, y, r, col, s], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", rotate: `${r}deg`, fontSize: s, fontWeight: 800, color: col, textShadow: "0 6px 0 rgba(0,0,0,0.3)" }}>JA</div>
    ))}

    <div style={{ position: "absolute", top: 1530, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: C.cyan, color: "#1a0b2e", fontWeight: 800, fontSize: 52, padding: "14px 36px", borderRadius: 999, boxShadow: "0 10px 0 rgba(0,0,0,0.3)", rotate: "-2deg" }}>
        Tu cerebro tiene la culpa
      </div>
    </div>
  </AbsoluteFill>
);
