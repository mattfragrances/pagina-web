import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { At, Bg, C, Cam, Chip, Flash, Sfx, Title, lerp, ramp, springIn } from "../fx";
import { BigX, Check, Drop, EyeDiagram, QMark, Sponge, Tito } from "../art";

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Flecha curva que se dibuja. */
const Arrow: React.FC<{ d: string; color: string; p: number; w?: number }> = ({ d, color, p, w = 12 }) => (
  <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} markerEnd={p > 0.95 ? "url(#ah)" : undefined} />
);
const ArrowDefs: React.FC<{ color: string }> = ({ color }) => (
  <defs>
    <marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 Z" fill={color} />
    </marker>
  </defs>
);

/* 1 · ¿Por qué lloras al bostezar? No estás triste… ¿qué pasa? */
export const B1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const yawn = interpolate(f, [8, 45, 110, 130], [0, 1, 1, 0.1], CL);
  const tears = ramp(f, 40, 100);
  return (
    <Bg tint="#1f3a6e">
      <Cam shakes={[139]}>
        <Title at={0} y={150} size={90} text="¿Por qué lloras cuando bostezas?" accent={["lloras"]} accentColor={C.cyan} />
        <At x={540} y={830} style={{ scale: String(springIn(f, 0, 22, 10)) }}>
          <Tito expr={f < 128 ? "yawn" : "surprised"} yawn={yawn} tears={f < 128 ? tears : 0.5} width={540} arms={f < 128 ? "up" : "shrug"} color="#ffb04f" />
        </At>
        <At x={850} y={1220} style={{ scale: String(springIn(f, 139, 14, 8)) }}>
          <div style={{ position: "relative" }}>
            <Tito expr="sad" width={190} color="#8fa3ff" />
            <div style={{ position: "absolute", inset: -20, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BigX size={230} />
            </div>
          </div>
        </At>
        <At x={300} y={1260} style={{ rotate: "-6deg", scale: String(springIn(f, 141, 14, 8)) }}>
          <Chip color={C.red} size={52}>¿TRISTE? NO</Chip>
        </At>
        <At x={880} y={480} style={{ scale: String(springIn(f, 174, 18, 6)), rotate: `${Math.sin(f / 4) * 10}deg` }}>
          <QMark size={160} color={C.cyan} />
        </At>
      </Cam>
      <Sfx at={2} s="pop" />
      <Sfx at={8} s="yawn" v={0.55} />
      <Sfx at={60} s="drip" />
      <Sfx at={85} s="drip" />
      <Sfx at={139} s="buzz" v={0.45} />
      <Sfx at={174} s="boing" v={0.45} />
    </Bg>
  );
};

/* 2 · Lágrimas todo el tiempo — la glándula lagrimal */
export const B2Gland: React.FC = () => {
  const f = useCurrentFrame();
  const gl = ramp(f, 171, 190);
  const arrow = ramp(f, 226, 250);
  return (
    <Bg tint="#123a5c">
      <Cam>
        <Title at={20} y={140} size={80} text="Tus ojos hacen lágrimas SIEMPRE" accent={["SIEMPRE"]} accentColor={C.cyan} />
        <At x={540} y={860} style={{ scale: String(springIn(f, 0, 24, 11)) }}>
          <EyeDiagram width={900} gland={gl} produce={0.35} showDuct={0} squeeze={0} />
          <svg width={900} height={720} viewBox="0 0 900 720" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <ArrowDefs color={C.yellow} />
            <Arrow d="M760 -10 Q790 90 730 170" color={C.yellow} p={arrow} />
          </svg>
          <div style={{ position: "absolute", left: 170, top: -130, scale: String(springIn(f, 175, 16, 8)) }}>
            <Chip color={C.cyan} size={50}>GLÁNDULA LAGRIMAL</Chip>
          </div>
          <div style={{ position: "absolute", left: 470, top: -40, scale: String(springIn(f, 230, 14, 8)) }}>
            <Chip color={C.yellow} size={36}>arriba y afuera</Chip>
          </div>
        </At>
        <div style={{ position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          {["Húmedos", "Limpios"].map((c, i) => (
            <div key={c} style={{ scale: String(springIn(f, 95 + i * 25, 16, 8)) }}>
              <Chip color={[C.green, C.yellow][i]} size={50}>{c}</Chip>
            </div>
          ))}
        </div>
      </Cam>
      <Sfx at={28} s="drip" />
      <Sfx at={60} s="drip" v={0.3} />
      <Sfx at={95} s="pop" />
      <Sfx at={120} s="pop" />
      <Sfx at={171} s="rise" v={0.3} />
      <Sfx at={190} s="ding" v={0.45} />
      <Sfx at={226} s="whoosh" v={0.25} />
    </Bg>
  );
};

/* 3 · Se escurren por la esquina del ojo hasta la nariz */
export const B3Drain: React.FC = () => {
  const f = useCurrentFrame();
  const duct = ramp(f, 29, 70);
  return (
    <Bg tint="#1d3b4f">
      <Cam>
        <Title at={10} y={140} size={80} text="¿Y a dónde van?" accent={["dónde"]} accentColor={C.yellow} />
        <At x={540} y={800}>
          <EyeDiagram width={900} produce={0.35} showDuct={duct} drain={1} />
          {/* aro en el desagüe */}
          <svg width={900} height={720} viewBox="0 0 900 720" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <circle cx={205} cy={345} r={40 + Math.sin(f / 5) * 6} stroke={C.yellow} strokeWidth={8} fill="none" opacity={ramp(f, 60, 75)} />
            <circle cx={215} cy={600} r={90 + Math.sin(f / 5) * 8} stroke={C.green} strokeWidth={8} fill="none" opacity={ramp(f, 161, 175)} />
          </svg>
          <div style={{ position: "absolute", left: 300, top: 340, scale: String(springIn(f, 62, 14, 8)) }}>
            <Chip color={C.yellow} size={44}>← DESAGÜE</Chip>
          </div>
          <div style={{ position: "absolute", left: 340, top: 600, scale: String(springIn(f, 161, 14, 8)) }}>
            <Chip color={C.green} size={48}>← NARIZ</Chip>
          </div>
        </At>
      </Cam>
      <Sfx at={29} s="whoosh" v={0.3} />
      <Sfx at={62} s="pop" />
      {[90, 120, 150, 180].map((t) => (
        <Sfx key={t} at={t} s="drip" v={0.3} />
      ))}
      <Sfx at={161} s="ding" v={0.4} />
    </Bg>
  );
};

/* 4 · El bostezo: estiramiento enorme de la cara */
export const B4Yawn: React.FC = () => {
  const f = useCurrentFrame();
  const yawn = ramp(f, 128, 160);
  const isYawn = f >= 128;
  const chips: [string, number, string][] = [
    ["Boca: ¡al máximo!", 130, C.pink],
    ["Mejillas: arriba", 180, C.yellow],
    ["Ojos: apretados", 205, C.cyan],
  ];
  return (
    <Bg tint="#4a2a6e">
      <Cam shakes={[175]}>
        <Title at={29} y={140} size={84} text="Un bostezo = ESTIRAMIENTO" accent={["ESTIRAMIENTO"]} accentColor={C.yellow} />
        <At x={540} y={790} style={{ scale: `${1 - 0.05 * yawn} ${1 + 0.12 * yawn}` }}>
          <Tito expr={isYawn ? "yawn" : "neutral"} yawn={yawn} width={560} arms={isYawn ? "up" : "down"} color="#ffb04f" />
        </At>
        {/* flechas de presión en mejillas */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: ramp(f, 175, 190) }}>
          <ArrowDefs color={C.yellow} />
          <Arrow d="M150 900 Q190 820 260 770" color={C.yellow} p={ramp(f, 175, 195)} w={16} />
          <Arrow d="M930 900 Q890 820 820 770" color={C.yellow} p={ramp(f, 175, 195)} w={16} />
        </svg>
        <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {chips.map(([c, at, col]) => (
            <div key={c} style={{ scale: String(springIn(f, at, 14, 8)) }}>
              <Chip color={col} size={44}>{c}</Chip>
            </div>
          ))}
        </div>
      </Cam>
      <Sfx at={29} s="rise" v={0.3} />
      <Sfx at={128} s="yawn" v={0.6} />
      <Sfx at={130} s="pop" />
      <Sfx at={180} s="pop" />
      <Sfx at={205} s="pop" />
    </Bg>
  );
};

/* 5 · Los músculos aprietan la glándula como una esponja */
export const B5Squeeze: React.FC = () => {
  const f = useCurrentFrame();
  const sq = ramp(f, 28, 60);
  const produce = interpolate(f, [28, 60, 161, 175], [0.35, 0.6, 0.6, 1], CL);
  const sponge = interpolate(f, [115, 140], [0, 1], CL);
  return (
    <Bg tint="#0f4a5a">
      <Cam shakes={[161]}>
        <Title at={10} y={140} size={78} text="¡Aprietan la glándula!" accent={["glándula!"]} accentColor={C.cyan} />
        <At x={540} y={640}>
          <EyeDiagram width={760} gland={1} squeeze={sq} produce={produce} showDuct={0} />
          <svg width={760} height={608} viewBox="0 0 900 720" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <ArrowDefs color={C.red} />
            <Arrow d="M640 -40 L640 130" color={C.red} p={ramp(f, 28, 45)} w={18} />
            <Arrow d="M880 215 L760 215" color={C.red} p={ramp(f, 34, 50)} w={18} />
          </svg>
        </At>
        <At x={330} y={1180} style={{ scale: String(springIn(f, 100, 16, 9)) }}>
          <Sponge width={300} squeeze={sponge} />
        </At>
        <At x={760} y={1180} style={{ scale: String(springIn(f, 108, 16, 9)) }}>
          <div style={{ fontSize: 56, fontWeight: 800, textAlign: "center", lineHeight: 1.1 }}>
            como una<br />
            <span style={{ color: C.yellow }}>esponja</span>
          </div>
        </At>
        <At x={540} y={1390} style={{ scale: String(springIn(f, 161, 14, 7)), rotate: "-4deg" }}>
          <Chip color={C.cyan} size={64}>¡MÁS LÁGRIMAS!</Chip>
        </At>
      </Cam>
      <Sfx at={28} s="thud" v={0.5} />
      <Sfx at={115} s="squish" v={0.6} />
      <Sfx at={161} s="splash" v={0.45} />
      {[165, 172, 179, 186, 193].map((t) => (
        <Sfx key={t} at={t} s="drip" v={0.3} />
      ))}
    </Bg>
  );
};

/* 6 · La cara apretada dificulta el desagüe */
export const B6Clog: React.FC = () => {
  const f = useCurrentFrame();
  const drain = interpolate(f, [60, 80], [1, 0.15], CL);
  return (
    <Bg tint="#4f1d3b">
      <Cam shakes={[75]}>
        <Title at={10} y={140} size={80} text="Y el desagüe… ¡se atasca!" accent={["¡se", "atasca!"]} accentColor={C.red} />
        <At x={540} y={800}>
          <EyeDiagram width={900} squeeze={1} gland={0.6} produce={0.8} showDuct={1} drain={drain} pool={ramp(f, 137, 200) * 0.35} />
          <div style={{ position: "absolute", left: 270, top: 380, scale: String(springIn(f, 75, 14, 7)), rotate: "-8deg" }}>
            <Chip color={C.red} size={56}>¡ATASCO!</Chip>
          </div>
          <div style={{ position: "absolute", left: 340, top: 600, scale: String(springIn(f, 137, 14, 8)) }}>
            <Chip color={C.yellow} size={44}>nariz: muy lento…</Chip>
          </div>
        </At>
      </Cam>
      <Sfx at={60} s="squish" v={0.5} />
      <Sfx at={75} s="thud" v={0.6} />
      <Sfx at={77} s="buzz" v={0.35} />
      <Sfx at={137} s="pop" />
      {[150, 170, 190].map((t) => (
        <Sfx key={t} at={t} s="drip" v={0.3} />
      ))}
    </Bg>
  );
};

/* 7 · Resultado: entran más, salen menos → se desbordan */
export const B7Overflow: React.FC = () => {
  const f = useCurrentFrame();
  const level = interpolate(f, [40, 135], [0.25, 1], CL);
  const over = f >= 135;
  return (
    <Bg tint="#123a6e">
      <Cam shakes={[135]}>
        <Title at={0} y={140} size={92} text="Resultado:" accent={["Resultado:"]} accentColor={C.yellow} />
        {/* grifo */}
        <At x={540} y={420}>
          <svg width={320} height={160} viewBox="0 0 320 160">
            <rect x={20} y={20} width={220} height={60} rx={24} fill="#a9b9d9" stroke="#4a5a7a" strokeWidth={8} />
            <rect x={190} y={60} width={60} height={70} rx={14} fill="#a9b9d9" stroke="#4a5a7a" strokeWidth={8} />
          </svg>
        </At>
        {/* chorro */}
        <div style={{ position: "absolute", left: 573, top: 488, width: 44, height: lerp(260, 120, level), background: "#3fb7ff", borderRadius: 20, opacity: ramp(f, 30, 40) }} />
        {/* vaso */}
        <div style={{ position: "absolute", left: 340, top: 640, width: 400, height: 520, borderLeft: "14px solid #e9e2ff", borderRight: "14px solid #e9e2ff", borderBottom: "14px solid #e9e2ff", borderRadius: "0 0 50px 50px", overflow: "hidden" }}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${level * 100}%`, background: "linear-gradient(#7fd8ff, #3fb7ff)" }}>
            <div style={{ position: "absolute", top: -10, left: -40, right: -40, height: 30, borderRadius: "50%", background: "#a8e6ff", translate: `${Math.sin(f / 5) * 20}px 0` }} />
          </div>
        </div>
        {/* desagüe pequeño */}
        <div style={{ position: "absolute", left: 528, top: 1172, width: 24, height: 60, background: "#3fb7ff", borderRadius: 10, opacity: 0.8 }} />
        {/* etiquetas */}
        <At x={210} y={560} style={{ scale: String(springIn(f, 58, 14, 8)) }}>
          <Chip color={C.green} size={46}>ENTRAN +++</Chip>
        </At>
        <At x={850} y={1230} style={{ scale: String(springIn(f, 90, 14, 8)) }}>
          <Chip color={C.red} size={46}>SALEN +</Chip>
        </At>
        {/* desborde */}
        {over
          ? new Array(10).fill(0).map((_, i) => {
              const t = f - 135 - i * 2;
              if (t < 0) return null;
              const side = i % 2 === 0 ? -1 : 1;
              const x = 540 + side * (210 + t * (4 + (i % 3)));
              const y = 640 + -20 * Math.sin(Math.min(1, t / 10) * Math.PI) + t * t * 0.4;
              return (
                <div key={i} style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>
                  <Drop size={50} />
                </div>
              );
            })
          : null}
        <At x={540} y={1380} style={{ scale: String(springIn(f, 135, 14, 6)), rotate: "-4deg" }}>
          <Chip color={C.cyan} size={66}>¡SE DESBORDAN!</Chip>
        </At>
      </Cam>
      <Flash at={135} />
      <Sfx at={30} s="whoosh" v={0.3} />
      <Sfx at={58} s="pop" />
      <Sfx at={90} s="pop" />
      <Sfx at={60} s="rise" v={0.3} />
      <Sfx at={135} s="splash" v={0.6} />
      <Sfx at={137} s="thud" v={0.4} />
    </Bg>
  );
};

/* 8 · No a todos les pasa — es normal. ¿Te dieron ganas de bostezar? */
export const B8Normal: React.FC = () => {
  const f = useCurrentFrame();
  const out = ramp(f, 145, 158);
  const people: [string, number][] = [
    ["#ffb04f", 1],
    ["#8fa3ff", 0],
    ["#5cf29b", 1],
  ];
  return (
    <Bg tint="#3a1460">
      <Cam shakes={[156]}>
        <div style={{ opacity: 1 - out }}>
          <Title at={20} y={150} size={84} text="No a todos les pasa" accent={["todos"]} accentColor={C.yellow} />
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 10 }}>
            {people.map(([col, tears], i) => (
              <div key={i} style={{ scale: String(springIn(f, 28 + i * 8, 16, 9)), display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
                <Tito expr="yawn" yawn={0.6 + 0.4 * Math.sin(f / 12 + i)} tears={tears} width={300} color={col} />
                <Chip color={tears ? C.cyan : "#dcd3f0"} size={34}>{tears ? "con lágrimas" : "sin lágrimas"}</Chip>
              </div>
            ))}
          </div>
          <At x={540} y={1240} style={{ scale: String(springIn(f, 95, 16, 8)) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Check size={110} draw={ramp(f, 97, 110)} />
              <div style={{ fontSize: 72, fontWeight: 800, color: C.green }}>¡Es normal!</div>
            </div>
          </At>
        </div>
        <Title at={156} y={200} size={96} text="¿Ya te dieron ganas de bostezar?" accent={["bostezar?"]} accentColor={C.yellow} />
        <At x={540} y={950} style={{ scale: String(springIn(f, 158, 22, 9) * (1 + 0.1 * Math.sin(f / 10))) }}>
          <Tito expr="yawn" yawn={ramp(f, 165, 190)} tears={ramp(f, 185, 215)} width={520} arms="up" color="#ffb04f" />
        </At>
      </Cam>
      <Sfx at={28} s="pop" />
      <Sfx at={36} s="pop" />
      <Sfx at={44} s="pop" />
      <Sfx at={97} s="ding" v={0.45} />
      <Sfx at={150} s="whoosh" v={0.35} />
      <Sfx at={165} s="yawn" v={0.55} />
    </Bg>
  );
};
