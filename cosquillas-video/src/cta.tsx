import React from "react";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { At, Bg, C, Sfx, Title, lerp, ramp, springIn } from "./fx";
import { Tito } from "./art";

/**
 * Tarjeta final reutilizable: "¿Quieres vídeos como este para tu marca?"
 * Incluye su voz en off (public/voz/voz-cta.mp3). Dura 366 frames (12,2 s a 30 fps).
 * Frases de la voz (frames locales): 6 «¿Quieres…?», 82 «Creo vídeos…», 222 «Mándame VIDEO…», fin 342.
 */
export const CtaFinal: React.FC = () => {
  const f = useCurrentFrame();
  const word = "VIDEO";
  const typed = Math.max(0, Math.min(word.length, Math.floor((f - 228) / 3)));
  const sent = f >= 246;
  const phoneIn = springIn(f, 60, 22, 11);
  return (
    <Bg tint="#5a1a7a">
      <Title at={4} y={150} size={84} text="¿Quieres vídeos como este para tu marca?" accent={["tu", "marca?"]} accentColor={C.yellow} />

      {/* Teléfono con chat */}
      <At x={600} y={lerp(1150, 830, phoneIn)} style={{ opacity: phoneIn, rotate: `${lerp(10, -4, phoneIn)}deg` }}>
        <div
          style={{
            width: 400,
            height: 560,
            background: "#0d0820",
            border: "12px solid #e9e2ff",
            borderRadius: 60,
            boxShadow: "0 24px 0 rgba(0,0,0,0.3)",
            padding: "50px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          <div style={{ alignSelf: "flex-start", background: "#2d2350", borderRadius: "26px 26px 26px 6px", padding: "16px 22px", fontSize: 32, fontWeight: 500, color: C.dim }}>
            ¡Hola!
          </div>
          {sent ? (
            <div
              style={{
                alignSelf: "flex-end",
                background: C.pink,
                borderRadius: "26px 26px 6px 26px",
                padding: "16px 26px",
                fontSize: 46,
                fontWeight: 800,
                color: "white",
                scale: String(springIn(f, 246, 14, 8)),
              }}
            >
              VIDEO <span style={{ fontSize: 26, color: C.cyan }}>✓✓</span>
            </div>
          ) : null}
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ flex: 1, height: 74, borderRadius: 37, background: "#2d2350", display: "flex", alignItems: "center", padding: "0 24px", fontSize: 38, fontWeight: 800, color: "white" }}>
              {sent ? "" : word.slice(0, typed)}
              {!sent && f % 16 < 8 ? <span style={{ color: C.pink }}>|</span> : null}
            </div>
            <div style={{ width: 74, height: 74, borderRadius: 37, background: C.pink, display: "flex", alignItems: "center", justifyContent: "center", scale: String(sent ? 1 + 0.25 * (1 - ramp(f, 246, 256)) : 1) }}>
              <svg width={36} height={36} viewBox="0 0 24 24">
                <path d="M3 11 L21 3 L14 21 L11 13 Z" fill="white" />
              </svg>
            </div>
          </div>
        </div>
      </At>

      {/* Tito saludando */}
      <At x={220} y={lerp(1300, 1000, springIn(f, 30, 22, 10))}>
        <Tito expr="smile" width={300} arms="up" look={0.8} />
      </At>

      <div
        style={{
          position: "absolute",
          top: 1200,
          left: 90,
          right: 90,
          textAlign: "center",
          fontSize: 50,
          fontWeight: 500,
          lineHeight: 1.3,
          color: C.white,
          opacity: ramp(f, 80, 92),
          translate: `0 ${lerp(30, 0, ramp(f, 80, 92))}px`,
        }}
      >
        Creo vídeos profesionales con <b style={{ color: C.cyan }}>inteligencia artificial</b> para empresas y creadores.
      </div>

      <div
        style={{
          position: "absolute",
          top: 1440,
          left: 80,
          right: 80,
          textAlign: "center",
          fontSize: 60,
          fontWeight: 800,
          lineHeight: 1.25,
          scale: String(springIn(f, 220, 18, 10)),
        }}
      >
        Mándame{" "}
        <span style={{ background: C.pink, padding: "2px 22px", borderRadius: 18, display: "inline-block", rotate: `${Math.sin(f / 5) * 3}deg` }}>«VIDEO»</span>{" "}
        por mensaje y te cuento cómo podemos trabajar juntos.
      </div>

      <Sequence from={6} name="Voz CTA" layout="none">
        <Audio src={staticFile("voz/voz-cta.mp3")} />
      </Sequence>
      <Sfx at={0} s="pop" />
      <Sfx at={30} s="boing" v={0.3} />
      <Sfx at={60} s="whoosh" v={0.3} />
      <Sfx at={220} s="pop" />
      {[228, 231, 234, 237, 240].map((t) => (
        <Sfx key={t} at={t} s="click" v={0.4} />
      ))}
      <Sfx at={246} s="pop" v={0.55} />
      <Sfx at={248} s="ding" v={0.4} />
      <Sfx at={300} s="sparkle" v={0.35} />
    </Bg>
  );
};
