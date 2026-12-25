import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { fontFamily, Sfx } from "../fx";
import { CtaFinal } from "../cta";
import { LINEAS } from "./lineas";
import { BusExterior, BusInterior, CameraRig, Cobrador, NightRoad, Person, Speaker, type PersonProps } from "./world";

type V3 = [number, number, number];
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.45, 0, 0.55, 1);
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...CL, easing: ease });
/** Pequeño movimiento de cámara en mano. */
const hand = (f: number, k = 0.012): V3 => [Math.sin(f / 23) * k, Math.sin(f / 17 + 1) * k, 0];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const FPS = 30;
const at = (id: string) => Math.round((LINEAS.find((l) => l.id === id)?.start ?? 0) * FPS);

/* ---------- Reparto ---------- */

const PROTA: PersonProps = { pos: [0.98, 0, 1], ry: Math.PI, top: "#8a95c9", skin: "#c98d63", hair: "#2a1a12", seed: 1 };
const SENORA: PersonProps = { pos: [0.55, 0, 1], ry: Math.PI, top: "#6b4a5e", skin: "#e2b38f", hair: "#bdbdbd", hairStyle: "bun", seed: 2 };
const CHICA_SKIN = "#cfd6e6";
const CHICA: PersonProps = { pos: [0.98, 0, 2], ry: Math.PI, top: "#e9e6f0", skin: CHICA_SKIN, hair: "#0c0c10", hairStyle: "long", seed: 3 };

const PASAJEROS: PersonProps[] = [
  { pos: [-0.98, 0, -4], top: "#3f7a5a", skin: "#a8724f", seed: 4 },
  { pos: [-0.55, 0, -3], top: "#9a4a42", skin: "#e0b090", hair: "#6a4a2a", seed: 5 },
  { pos: [0.98, 0, -3], top: "#b8953a", skin: "#8a5a3a", seed: 6 },
  { pos: [0.55, 0, -2], top: "#2f7f86", skin: "#d9a57e", hair: "#1a1a1a", hairStyle: "bun", seed: 7 },
  { pos: [-0.98, 0, -1], top: "#c0703a", skin: "#c98d63", seed: 8 },
  { pos: [-0.55, 0, 0], top: "#7a7f8f", skin: "#6e4630", seed: 9 },
  { pos: [-0.98, 0, 2], top: "#6a4a9a", skin: "#e8c0a0", hair: "#8a5a2a", hairStyle: "long", seed: 10 },
  { pos: [-0.55, 0, 3], top: "#b85a7a", skin: "#a8724f", seed: 11 },
  { pos: [0.55, 0, 3], top: "#4a5a8a", skin: "#d9a57e", seed: 12 },
  { pos: [-0.98, 0, 4], top: "#5a6a3a", skin: "#c98d63", hair: "#cfcfcf", seed: 13 },
  { pos: [0.98, 0, -1], top: "#3a3f5a", skin: "#e0b090", seed: 14 },
];

/** Todos los pasajeros con la boca tapada (miran al frente = -z). */
const Pasajeros: React.FC<{ override?: Partial<PersonProps>; breath?: boolean }> = ({ override, breath }) => (
  <>
    {PASAJEROS.map((p, i) => (
      <Person key={i} ry={Math.PI} pose="mouth" face="scared" tremble={0.6} breath={breath} {...p} {...override} />
    ))}
  </>
);

/* ---------- Subtítulos estilo "historia de terror" ---------- */

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const line = LINEAS.find((l) => t >= l.start - 0.05 && t < l.end + 0.25);
  if (!line) return null;
  const words = line.text.split(" ");
  // trozos de 1–2 palabras, repartidos según su longitud
  const chunks: string[] = [];
  for (let i = 0; i < words.length; ) {
    const take = words[i].length > 7 || i === words.length - 1 ? 1 : 2;
    chunks.push(words.slice(i, i + take).join(" "));
    i += take;
  }
  const total = chunks.reduce((n, c) => n + c.length + 2, 0);
  let acc = 0;
  let idx = 0;
  const p = (t - line.start) / (line.end - line.start);
  for (let i = 0; i < chunks.length; i++) {
    acc += chunks[i].length + 2;
    if (p * total < acc) {
      idx = i;
      break;
    }
    idx = i;
  }
  const chunkStart = line.start + ((acc - chunks[idx].length - 2) / total) * (line.end - line.start);
  const pop = interpolate(t - chunkStart, [0, 0.12], [0.85, 1], { ...CL, easing: Easing.out(Easing.back(3)) });
  const color = line.fx === "bocina" ? "#ff3b3b" : line.fx === "chica" ? "#bfe6ff" : "#ffffff";
  const glitch = line.fx === "bocina" ? (random(`g${f}`) - 0.5) * 10 : 0;
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, textAlign: "center", fontFamily }}>
      <span
        style={{
          display: "inline-block",
          fontSize: line.fx === "bocina" ? 104 : 92,
          fontWeight: 800,
          color,
          scale: String(pop),
          translate: `${glitch}px 0`,
          textShadow: "0 6px 18px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,1)",
          letterSpacing: line.fx === "bocina" ? 4 : 0,
        }}
      >
        {chunks[idx]}
      </span>
    </div>
  );
};

/* ---------- Tomas ---------- */

const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
      {children}
    </ThreeCanvas>
  );
};

/** Viñeta oscura y grano para el ambiente. */
const Grade: React.FC<{ red?: number }> = ({ red = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,10,0.75) 100%)" }} />
      <AbsoluteFill style={{ background: "#ff0000", opacity: red * 0.25, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ opacity: 0.06, backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "3px 3px", backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px` }} />
    </>
  );
};

const T1Exterior: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 110);
  return (
    <Canvas>
      <NightRoad speed={0.6} />
      <BusExterior />
      <CameraRig pos={mix([5.5, 2.4, -15], [3.2, 2.2, -9], p)} look={[0, 1.6, -1]} fov={50} />
    </Canvas>
  );
};

const T2Despiertas: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 120);
  return (
    <Canvas>
      <BusInterior />
      <Pasajeros />
      <Person {...SENORA} pose="mouth" face="scared" />
      <Person {...CHICA} face="blank" />
      <Person {...PROTA} face="scared" headY={Math.sin(f / 20) * 0.5} headX={-0.1} />
      <CameraRig pos={add(mix([1.25, 1.75, 2.05], [1.15, 1.7, 1.75], p), hand(f))} look={[0.1, 1.2, -3]} fov={52} />
    </Canvas>
  );
};

const T3Frente: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 60);
  return (
    <Canvas>
      <BusInterior flicker={0.3} />
      <Pasajeros />
      <Cobrador pos={[0, 0, -6]} />
      <CameraRig pos={add(mix([0, 1.5, 3.5], [0, 1.55, 1.5], p), hand(f))} look={[0, 1.6, -6]} fov={45} />
    </Canvas>
  );
};

const T4Mide: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 140);
  return (
    <Canvas>
      <BusInterior flicker={0.2} />
      <Pasajeros />
      <Cobrador pos={[0, 0, -5]} headTilt={Math.sin(f / 15) * 0.15} />
      <CameraRig pos={add([0.3, 0.3, -2.4], hand(f, 0.006))} look={mix([0, 0.5, -5], [0, 2.0, -4.8], p)} fov={66} />
    </Canvas>
  );
};

const T5Oreja: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 90);
  return (
    <Canvas>
      <BusInterior flicker={0.25} />
      <Cobrador pos={[0, 0, -5]} headY={Math.sin(f / 18) * 0.2} headTilt={0.1} />
      <CameraRig pos={add(mix([0.55, 2.05, -3.4], [0.25, 2.05, -3.8], p), hand(f, 0.004))} look={[0, 2.12, -4.5]} fov={38} />
    </Canvas>
  );
};

const T6Cuenta: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 110], [-5, -2.6], CL);
  const look = Math.sin(f / 12) * 0.9;
  return (
    <Canvas>
      <BusInterior flicker={0.2} />
      <Pasajeros />
      <Cobrador pos={[0, 0, z]} walk={f / 30} headY={look} headTilt={0.25} />
      <CameraRig pos={add([-0.2, 1.35, 1.2], hand(f))} look={[0, 1.6, z]} fov={46} />
    </Canvas>
  );
};

const T7Bocina: React.FC = () => {
  const f = useCurrentFrame();
  const local = f;
  const glow = random(`s${Math.floor(f / 2)}`) > 0.3 ? 1 : 0.3;
  const n2 = at("trece") - at("doce");
  return (
    <>
      <Canvas>
        <BusInterior flicker={0.35} red={0} />
        <Speaker pos={[0, 2.36, 0]} glow={glow} />
        <CameraRig pos={add([0.35, 1.7, 0.9], hand(f, 0.008))} look={[0, 2.35, 0]} fov={42} />
      </Canvas>
      <AbsoluteFill style={{ fontFamily, alignItems: "center", justifyContent: "center" }}>
        <div style={{ marginTop: 650, display: "flex", gap: 40, alignItems: "center" }}>
          <div style={{ fontSize: 230, fontWeight: 800, color: "#ffffff", opacity: interpolate(local, [6, 12], [0, 1], CL), textShadow: "0 0 30px rgba(0,0,0,0.9)" }}>12</div>
          <div style={{ fontSize: 120, color: "#9aa3c8", opacity: interpolate(local, [n2, n2 + 6], [0, 1], CL) }}>≠</div>
          <div
            style={{
              fontSize: 230,
              fontWeight: 800,
              color: "#ff3030",
              opacity: interpolate(local, [n2 + 4, n2 + 10], [0, 1], CL),
              scale: String(interpolate(local, [n2 + 4, n2 + 14], [1.6, 1], CL)),
              textShadow: "0 0 40px rgba(255,0,0,0.7)",
              translate: `${(random(`x${f}`) - 0.5) * 8}px 0`,
            }}
          >
            13
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const T8Aguantas: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 50);
  return (
    <Canvas>
      <BusInterior flicker={0.1} lightK={0.8} />
      <Person {...PROTA} ry={Math.PI} face="hold" tremble={1} />
      <CameraRig pos={add(mix([1.0, 1.35, 0.35], [0.99, 1.37, 0.5], p), hand(f, 0.004))} look={[0.98, 1.36, 1]} fov={34} />
    </Canvas>
  );
};

const T9Pasa: React.FC = () => {
  const f = useCurrentFrame();
  const stopAt = at("pasa") + 35 - at("pasa");
  const z = interpolate(f, [0, 45, 95, 145], [-2.5, 0.75, 0.75, 4.2], CL);
  const lean = interpolate(f, [45, 60, 85, 95], [0, 1, 1, 0], CL);
  const relief = f > at("salvaste") - at("pasa");
  return (
    <Canvas>
      <BusInterior flicker={0.15} />
      <Pasajeros />
      <Person {...SENORA} pose="mouth" face="scared" tremble={0.6} />
      <Person {...CHICA} face="blank" />
      <Person {...PROTA} face={relief ? "neutral" : "hold"} tremble={relief ? 0 : 1} />
      <Cobrador pos={[0.05, 0, z]} ry={f > 95 ? 0 : 0} walk={f > 95 || f < 45 ? f / 30 : 0} headY={lean * 1.3} headTilt={0.2 + lean * 0.35} stoop={0.55 + lean * 0.2} />
      <CameraRig pos={add([0.72, 1.5, 0.05 + stopAt * 0], hand(f))} look={mix([0.75, 1.6, 1.0], [0.85, 1.45, 1.0], lean)} fov={64} />
    </Canvas>
  );
};

const T10Senora: React.FC = () => {
  const f = useCurrentFrame();
  const pinch = f > 40;
  return (
    <Canvas>
      <BusInterior flicker={0.1} />
      <Person {...SENORA} pose={pinch ? "pinch" : "mouth"} poseR="mouth" face="smirk" headY={pinch ? -0.6 : -0.2} />
      <Person {...PROTA} face={pinch ? "yell" : "hold"} tremble={pinch ? 1.5 : 1} headY={pinch ? 0.5 : 0} />
      <CameraRig pos={add([0.76, 1.38, 0.18], hand(f, 0.006))} look={[0.76, 1.3, 1]} fov={50} />
    </Canvas>
  );
};

const T11Senalan: React.FC = () => {
  const f = useCurrentFrame();
  const turn = prog(f, 0, 25);
  return (
    <Canvas>
      <BusInterior flicker={0.25} />
      {PASAJEROS.map((p, i) => {
        const pz = (p.pos as V3)[2];
        const toProta = Math.atan2(0.98 - (p.pos as V3)[0], 1 - pz);
        const ry = pz < 1 ? Math.PI + (toProta - Math.PI) * turn : Math.PI + (toProta - Math.PI) * turn;
        return <Person key={i} {...p} ry={ry} pose="rest" poseR={turn > 0.6 ? "point" : "rest"} face="smirk" />;
      })}
      <Person {...SENORA} ry={Math.PI - 1.4 * turn} pose="rest" poseR="point" face="smirk" />
      <Person {...PROTA} face="scared" tremble={1.2} />
      <Person {...CHICA} face="blank" />
      <CameraRig pos={add([0.1, 1.9, -4.2], hand(f))} look={[0.6, 1.1, 1.2]} fov={48} />
    </Canvas>
  );
};

const T12Voltea: React.FC = () => {
  const f = useCurrentFrame();
  const turn = interpolate(f, [8, 20], [0, Math.PI], { ...CL, easing: Easing.out(Easing.cubic) });
  const push = prog(f, 0, 45);
  return (
    <Canvas>
      <BusInterior flicker={0.5} red={f > 14 ? 1 : 0} />
      <Pasajeros />
      <Cobrador pos={[0, 0, 4.6]} ry={turn} headTilt={0.2} />
      <CameraRig pos={add(mix([0.6, 1.45, 1.2], [0.3, 1.8, 2.8], push), hand(f, 0.02))} look={[0, 2.0, 4.6]} fov={44} />
    </Canvas>
  );
};

const T13Chica: React.FC = () => {
  const f = useCurrentFrame();
  const door = prog(f, 20, 45);
  return (
    <Canvas>
      <BusInterior flicker={0.3} doorOpen={door} />
      <Pasajeros override={{ pose: "rest", poseR: "point", face: "smirk", ry: Math.PI * 0.2 }} />
      <Person {...PROTA} seated={false} pos={[0.25, 0, 3.3]} ry={Math.PI * 0.35} face="scared" pose="rest" poseR="reach" />
      <Person {...CHICA} seated={false} pos={[0.85, 0, 4.1]} ry={-Math.PI * 0.62} face="neutral" pose="rest" poseR="grab" />
      <Cobrador pos={[0, 0, 0.2]} ry={0} walk={f / 30} headTilt={0.2} />
      <CameraRig pos={add([-0.95, 1.55, 5.3], hand(f, 0.015))} look={[0.6, 1.4, 3.7]} fov={62} />
    </Canvas>
  );
};

const T14Frio: React.FC = () => {
  const f = useCurrentFrame();
  const ellaAt = at("ella") - at("frio");
  if (f < ellaAt - 3) {
    const p = prog(f, 0, ellaAt);
    return (
      <Canvas>
        <BusInterior flicker={0.1} lightK={0.85} />
        <Pasajeros override={{ pose: "rest", face: "scared" }} breath />
        <Person {...SENORA} pose="rest" face="scared" breath />
        <Person {...PROTA} face="scared" breath />
        <CameraRig pos={add(mix([-0.3, 1.45, -1.9], [-0.1, 1.45, -1.3], p), hand(f))} look={[0.3, 1.3, 1.5]} fov={45} />
      </Canvas>
    );
  }
  const p = prog(f, ellaAt, ellaAt + 60);
  return (
    <Canvas>
      <BusInterior flicker={0.05} lightK={0.7} />
      <Person {...CHICA} face="neutral" headY={0.1} />
      <Person {...PROTA} face="scared" breath />
      <CameraRig pos={add(mix([1.0, 1.42, 1.25], [0.99, 1.4, 1.42], p), hand(f, 0.003))} look={[0.98, 1.36, 2]} fov={32} />
    </Canvas>
  );
};

const T15Eleccion: React.FC = () => {
  const f = useCurrentFrame();
  const aAt = at("a") - at("haces");
  const bAt = at("b") - at("haces");
  const cAt = at("comenta") - at("haces");
  const card = (k: number) => interpolate(f, [k, k + 10], [0, 1], { ...CL, easing: Easing.out(Easing.back(2)) });
  return (
    <>
      <Canvas>
        <BusInterior flicker={0.2} doorOpen={1} red={1} lightK={0.7} />
        <Pasajeros override={{ pose: "rest", poseR: "point", face: "smirk" }} />
        <Person {...SENORA} pose="rest" poseR="point" face="smirk" ry={Math.PI + 1.2} />
        <Person {...CHICA} seated={false} pos={[0.9, 0, 3.8]} ry={Math.PI * 1.1} face="neutral" poseR="grab" />
        <Cobrador pos={[0, 0, 5.4]} ry={Math.PI} headTilt={0.2} />
        <CameraRig pos={add([0.2, 2.0, -0.6], hand(f, 0.01))} look={[0.5, 1.2, 3.5]} fov={55} />
      </Canvas>
      <AbsoluteFill style={{ background: "rgba(0,0,12,0.45)" }} />
      <AbsoluteFill style={{ fontFamily, alignItems: "center" }}>
        <div style={{ marginTop: 560, display: "flex", flexDirection: "column", gap: 34, width: 900 }}>
          {[
            { k: aAt, l: "A", t: "Saltas con la chica", c: "#3fa0ff" },
            { k: bAt, l: "B", t: "Le tapas la boca a la señora", c: "#ff3b3b" },
          ].map((o) => (
            <div
              key={o.l}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                background: "rgba(5,8,25,0.85)",
                border: `5px solid ${o.c}`,
                borderRadius: 34,
                padding: "26px 34px",
                scale: String(card(o.k)),
                opacity: card(o.k),
                boxShadow: `0 0 40px ${o.c}66`,
              }}
            >
              <div style={{ width: 120, height: 120, borderRadius: 60, background: o.c, color: "white", fontSize: 80, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{o.l}</div>
              <div style={{ color: "white", fontSize: 58, fontWeight: 800, lineHeight: 1.1 }}>{o.t}</div>
            </div>
          ))}
          <div style={{ textAlign: "center", color: "#ffd23f", fontSize: 60, fontWeight: 800, marginTop: 30, opacity: card(cAt), scale: String(card(cAt)), textShadow: "0 6px 18px rgba(0,0,0,0.9)" }}>
            Comenta A o B
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

/* ---------- Montaje ---------- */

const SHOTS: { name: string; from: number; C: React.FC; red?: boolean }[] = [
  { name: "1 Exterior", from: 0, C: T1Exterior },
  { name: "2 Despiertas", from: at("despiertas") - 4, C: T2Despiertas },
  { name: "3 Al frente", from: at("frente") - 4, C: T3Frente },
  { name: "4 Mide", from: at("mide") - 4, C: T4Mide },
  { name: "5 Oreja", from: at("oreja") - 4, C: T5Oreja },
  { name: "6 Cuenta", from: at("boletos") - 4, C: T6Cuenta },
  { name: "7 Bocina", from: at("doce") - 6, C: T7Bocina },
  { name: "8 Aguantas", from: at("aguantas") - 4, C: T8Aguantas },
  { name: "9 Pasa", from: at("pasa") - 4, C: T9Pasa },
  { name: "10 Señora", from: at("senora") - 4, C: T10Senora },
  { name: "11 Señalan", from: at("senalan") - 4, C: T11Senalan },
  { name: "12 Voltea", from: at("voltea") - 4, C: T12Voltea, red: true },
  { name: "13 Chica", from: at("chica") - 4, C: T13Chica },
  { name: "14 Frío", from: at("frio") - 4, C: T14Frio },
  { name: "15 Elección", from: at("haces") - 6, C: T15Eleccion, red: true },
];
export const HISTORIA_FRAMES = Math.round(LINEAS[LINEAS.length - 1].end * FPS) + 24;
export const CTA_FRAMES = 366;
export const COBRADOR_FRAMES = HISTORIA_FRAMES + CTA_FRAMES;

/** Corte con destello negro breve. */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "black", opacity: interpolate(f, [0, 4], [1, 0], CL) }} />;
};

export const CobradorVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {SHOTS.map((s, i) => {
      const to = i + 1 < SHOTS.length ? SHOTS[i + 1].from : HISTORIA_FRAMES;
      return (
        <Sequence key={s.name} name={s.name} from={s.from} durationInFrames={to - s.from}>
          <s.C />
          <Grade red={s.red ? 1 : 0} />
          <CutFlash />
        </Sequence>
      );
    })}

    <Sequence name="Subtítulos" durationInFrames={HISTORIA_FRAMES}>
      <Caption />
    </Sequence>

    {/* Audio: voz + ambiente + efectos */}
    <Audio src={staticFile("voz/voz-cobrador.mp3")} />
    <Sequence name="Motor" durationInFrames={HISTORIA_FRAMES}>
      <Audio src={staticFile("sfx/engine.mp3")} volume={(f) => interpolate(f, [0, 20, HISTORIA_FRAMES - 30, HISTORIA_FRAMES], [0, 0.35, 0.35, 0], CL)} />
    </Sequence>
    <Sfx at={at("frente") - 4} s="drone" v={0.5} len={180} />
    <Sfx at={at("oreja") - 2} s="sting" v={0.55} len={50} />
    <Sfx at={at("doce") - 8} s="static" v={0.4} len={36} />
    <Sfx at={at("trece") - 4} s="static" v={0.4} len={36} />
    <Sfx at={at("trece") + 8} s="thud" v={0.6} />
    <Sfx at={at("aguantas") - 4} s="heartbeat" v={0.8} len={96} />
    <Sfx at={at("pasa") + 40} s="heartbeat" v={0.7} len={96} />
    <Sfx at={at("senora") + 36} s="sting" v={0.5} len={50} />
    <Sfx at={at("senalan")} s="drone" v={0.45} len={180} />
    <Sfx at={at("voltea") + 10} s="sting" v={0.8} len={50} />
    <Sfx at={at("chica") + 16} s="hiss" v={0.5} />
    <Sfx at={at("chica") + 20} s="wind" v={0.45} len={150} />
    <Sfx at={at("frio")} s="wind" v={0.35} len={150} />
    <Sfx at={at("ella") - 2} s="thud" v={0.6} />
    <Sfx at={at("haces") - 4} s="drone" v={0.45} len={180} />
    <Sfx at={at("a")} s="click" v={0.5} />
    <Sfx at={at("b")} s="click" v={0.5} />

    <Sequence name="Llamada a la acción" from={HISTORIA_FRAMES} durationInFrames={CTA_FRAMES}>
      <CtaFinal />
    </Sequence>
  </AbsoluteFill>
);
