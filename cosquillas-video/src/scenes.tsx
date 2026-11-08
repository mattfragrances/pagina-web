import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { At, Bg, C, Cam, Chip, Flash, LaughBurst, Sfx, Title, lerp, ramp, springIn } from "./fx";
import {
  BigX, Brain, Burst, Cerebellum, Check, Flask, Hand, Paper, QMark, Robot, Timer, Tito, Volume, Wave,
} from "./art";

/* 1 · ¿Puedes hacerte cosquillas? — No funciona. ¿Por qué? */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const handIn = ramp(f, 18, 40);
  const expr = f < 55 ? "smile" : f < 99 ? "neutral" : "bored";
  return (
    <Bg tint="#3a1460">
      <Cam shakes={[99]}>
        <Title at={0} y={160} text="¿Puedes hacerte cosquillas?" accent={["cosquillas?"]} accentColor={C.pink} size={96} />
        <At x={540} y={830} style={{ scale: String(springIn(f, 4, 22, 10)) }}>
          <Tito expr={expr} width={520} arms={f > 99 ? "shrug" : "down"} look={f < 60 ? -0.6 : 0} />
        </At>
        <At x={lerp(-150, 330, handIn)} y={lerp(1300, 980, handIn)} style={{ rotate: "40deg" }}>
          <Hand width={190} skin="#ff7eb6" sleeve="#ff7eb6" wiggle={f > 40 && f < 99 ? 18 : 0} speed={1.3} />
        </At>
        <At x={540} y={830} style={{ scale: String(interpolate(f, [99, 108], [3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), opacity: f >= 99 ? 0.92 : 0 }}>
          <BigX size={520} />
        </At>
        <At x={540} y={1260} style={{ rotate: "-6deg", scale: String(springIn(f, 101, 14, 8)) }}>
          <Chip color={C.red} size={64}>NO FUNCIONA</Chip>
        </At>
        <At x={880} y={470} style={{ scale: String(springIn(f, 140, 18, 6)), rotate: `${Math.sin(f / 4) * 10}deg` }}>
          <QMark size={170} />
        </At>
      </Cam>
      <Sfx at={2} s="pop" />
      <Sfx at={20} s="whoosh" v={0.3} />
      <Sfx at={99} s="buzz" v={0.5} />
      <Sfx at={99} s="thud" v={0.6} />
      <Sfx at={140} s="boing" v={0.5} />
    </Bg>
  );
};

/* 2 · Pero si alguien más te toca… ¡no puedes parar de reír! */
export const S2Others: React.FC = () => {
  const f = useCurrentFrame();
  const handIn = ramp(f, 29, 52);
  const laughing = f > 58;
  return (
    <Bg tint={laughing ? "#6a1650" : "#2a1f5c"}>
      <Cam shakes={[108]}>
        <Title at={22} y={160} text="Pero si te toca OTRA persona…" accent={["OTRA"]} size={84} />
        <At x={480} y={850}>
          <Tito expr={laughing ? "laugh" : "neutral"} laughing={laughing} width={500} look={f > 25 ? 0.8 : 0} />
        </At>
        <At x={lerp(1300, 820, handIn)} y={lerp(1150, 960, handIn)} style={{ rotate: "-55deg" }}>
          <Hand width={210} skin="#ffc48c" sleeve="#3f7cff" wiggle={f > 50 ? 28 : 4} speed={1.6} />
        </At>
        <LaughBurst at={60} x={480} y={780} n={8} />
        <LaughBurst at={108} x={480} y={780} n={14} />
        <At x={540} y={1300} style={{ scale: String(springIn(f, 108, 16, 7)), rotate: `${Math.sin(f / 3) * 4}deg` }}>
          <Chip color={C.yellow} size={80}>¡JAJAJA!</Chip>
        </At>
      </Cam>
      <Sfx at={29} s="whoosh" v={0.4} />
      <Sfx at={55} s="tickle" v={0.4} />
      <Sfx at={108} s="tickle" v={0.5} />
      <Sfx at={110} s="pop" />
      <Sfx at={118} s="pop" />
    </Bg>
  );
};

/* 3 · El responsable es tu cerebelo… coordina… y los predice. */
export const S3Cerebellum: React.FC = () => {
  const f = useCurrentFrame();
  const hl = ramp(f, 26, 46);
  const up = ramp(f, 90, 110);
  const arrow = ramp(f, 30, 50);
  const chips = ["Equilibrio", "Movimientos", "Postura"];
  return (
    <Bg tint="#123a5c">
      <Cam shakes={[202]}>
        <Title at={8} y={150} text="El responsable:" size={70} color={C.dim} />
        <At x={540} y={lerp(800, 640, up)} style={{ scale: String(springIn(f, 0, 26, 12) * lerp(1.15, 0.95, up)) }}>
          <Brain width={620} highlight={hl} pulse={f > 202} />
          {/* flecha al cerebelo */}
          <svg width={300} height={200} style={{ position: "absolute", left: 470, top: 420, overflow: "visible" }}>
            <path d="M200 180 Q140 120 60 40" stroke={C.cyan} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
            <path d="M60 40 l40 6 M60 40 l6 40" stroke={C.cyan} strokeWidth={12} strokeLinecap="round" opacity={arrow > 0.95 ? 1 : 0} />
          </svg>
          <div style={{ position: "absolute", left: 470, top: 620, scale: String(springIn(f, 44, 16, 8)) }}>
            <Chip color={C.cyan} size={60}>CEREBELO</Chip>
          </div>
          {/* órbita "predicción" */}
          {f > 202 ? (
            <svg width={300} height={200} viewBox="0 0 300 200" style={{ position: "absolute", left: 290, top: 300, overflow: "visible", rotate: `${f * 3}deg`, opacity: ramp(f, 202, 215) }}>
              <ellipse cx={150} cy={100} rx={140} ry={90} stroke={C.yellow} strokeWidth={8} strokeDasharray="20 18" fill="none" />
            </svg>
          ) : null}
        </At>
        <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
          {chips.map((c, i) => (
            <div key={c} style={{ scale: String(springIn(f, 100 + i * 12, 16, 8)) }}>
              <Chip color={["#5cf29b", "#ffd23f", "#ff9ebd"][i]} size={42}>{c}</Chip>
            </div>
          ))}
        </div>
        <At x={540} y={1310} style={{ scale: String(springIn(f, 202, 18, 7)) }}>
          <div style={{ fontSize: 104, fontWeight: 800, color: C.yellow, textShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>¡LOS PREDICE!</div>
        </At>
      </Cam>
      <Sfx at={4} s="whoosh" v={0.3} />
      <Sfx at={30} s="rise" v={0.3} />
      <Sfx at={46} s="ding" v={0.45} />
      <Sfx at={100} s="pop" />
      <Sfx at={112} s="pop" />
      <Sfx at={124} s="pop" />
      <Sfx at={202} s="sparkle" v={0.5} />
    </Bg>
  );
};

/** Línea que se dibuja con un pulso que viaja. */
const Signal: React.FC<{ d: string; color: string; from: number; to: number }> = ({ d, color, from, to }) => {
  const f = useCurrentFrame();
  const p = ramp(f, from, to);
  return (
    <>
      <path d={d} stroke="rgba(255,255,255,0.12)" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - p} />
      <path d={d} stroke="white" strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.02 2" strokeDashoffset={-p + 0.01} opacity={p > 0 && p < 1 ? 1 : 0} />
    </>
  );
};

/* 4 · Orden a la mano + copia al cerebelo → predicción */
export const S4Copy: React.FC = () => {
  const f = useCurrentFrame();
  const copyT = ramp(f, 86, 140);
  return (
    <Bg tint="#1d3b4f">
      <Cam>
        <Title at={20} y={130} text="Cuando mueves la mano…" size={78} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Signal d="M480 560 Q300 700 280 900" color={C.yellow} from={31} to={70} />
          <Signal d="M600 560 Q800 700 810 930" color={C.cyan} from={86} to={140} />
        </svg>
        <At x={540} y={430} style={{ scale: String(springIn(f, 0, 20, 10)) }}>
          <Brain width={360} highlight={0.2} />
        </At>
        <At x={280} y={1040} style={{ scale: String(springIn(f, 8, 20, 10)) }}>
          <Hand width={200} skin="#ff7eb6" sleeve="#ff7eb6" wiggle={f > 70 ? 20 : 0} speed={1.2} />
        </At>
        <At x={280} y={1250} style={{ opacity: ramp(f, 40, 55) }}>
          <Chip color={C.yellow} size={44}>ORDEN: ¡muévete!</Chip>
        </At>
        <At x={810} y={1010} style={{ scale: String(springIn(f, 82, 20, 10)) }}>
          <Cerebellum width={280} glow={ramp(f, 140, 150)} />
          <div style={{ fontSize: 46, fontWeight: 800, color: C.cyan, marginTop: 10 }}>Cerebelo</div>
        </At>
        {f > 84 && f < 145 ? (
          <At x={lerp(600, 810, copyT)} y={lerp(600, 930, copyT)} style={{ rotate: `${lerp(-10, 12, copyT)}deg`, scale: String(lerp(0.9, 0.5, copyT)) }}>
            <Paper label="COPIA" color={C.cyan} />
          </At>
        ) : null}
        <At x={760} y={1320} style={{ scale: String(springIn(f, 151, 18, 9)) }}>
          <div style={{ background: "white", color: "#1a0b2e", borderRadius: 40, padding: "18px 30px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 12px 0 rgba(0,0,0,0.25)" }}>
            <div style={{ rotate: "-30deg" }}>
              <Hand width={70} skin="#ff7eb6" sleeve="#ff7eb6" wiggle={14} />
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: "#1aa7c9" }}>PREDICCIÓN</div>
              <div style={{ fontSize: 40, fontWeight: 800 }}>“Cosquilla aquí”</div>
              <div style={{ height: 14, width: 300, background: "#e8e0f5", borderRadius: 7, marginTop: 8 }}>
                <div style={{ height: 14, width: `${ramp(f, 160, 200) * 100}%`, background: C.green, borderRadius: 7 }} />
              </div>
            </div>
          </div>
        </At>
      </Cam>
      <Sfx at={31} s="click" v={0.6} />
      <Sfx at={33} s="rise" v={0.25} />
      <Sfx at={70} s="pop" />
      <Sfx at={86} s="whoosh" v={0.35} />
      <Sfx at={140} s="pop" />
      <Sfx at={151} s="ding" v={0.45} />
    </Bg>
  );
};

/* 5 · Predicción = sensación → volumen abajo. Sin sorpresa, no hay cosquillas */
export const S5Cancel: React.FC = () => {
  const f = useCurrentFrame();
  const merge = ramp(f, 34, 64);
  const vol = 1 - ramp(f, 98, 150);
  const amp = lerp(40, 8, ramp(f, 98, 150));
  const out = ramp(f, 160, 175);
  return (
    <Bg tint="#3b1d4f">
      <Cam shakes={[160]}>
        <At x={540} y={lerp(330, 440, merge)}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.cyan, opacity: 1 - merge }}>PREDICCIÓN</div>
          <Wave color={C.cyan} amp={amp} />
        </At>
        <At x={540} y={lerp(560, 460, merge)}>
          <Wave color={C.pink} amp={amp} phase={lerp(2.5, 0, merge)} />
          <div style={{ fontSize: 40, fontWeight: 800, color: C.pink, opacity: 1 - merge }}>SENSACIÓN</div>
        </At>
        <At x={540} y={300} style={{ scale: String(springIn(f, 64, 16, 8)) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Check size={110} draw={ramp(f, 66, 80)} />
            <div style={{ fontSize: 70, fontWeight: 800, color: C.green }}>¡COINCIDEN!</div>
          </div>
        </At>
        <At x={540} y={lerp(860, 800, out)} style={{ opacity: ramp(f, 80, 95), scale: String(lerp(1, 0.75, out)) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.dim, marginBottom: 20 }}>VOLUMEN DE COSQUILLAS</div>
          <Volume level={vol} />
        </At>
        <At x={540} y={1060} style={{ scale: String(springIn(f, 160, 16, 8)) }}>
          <div style={{ fontSize: 72, fontWeight: 800, color: C.yellow, textAlign: "center", lineHeight: 1.1 }}>Sin sorpresa =<br />sin cosquillas</div>
        </At>
        <At x={540} y={1300} style={{ scale: String(springIn(f, 168, 18, 10)) }}>
          <Tito expr="bored" width={240} />
        </At>
      </Cam>
      <Sfx at={34} s="whoosh" v={0.3} />
      <Sfx at={64} s="ding" v={0.45} />
      {[100, 110, 120, 130, 140, 150].map((t) => (
        <Sfx key={t} at={t} s="click" v={0.5} />
      ))}
      <Sfx at={160} s="thud" v={0.6} />
    </Bg>
  );
};

/* 6 · Cuando otra persona te toca: ¿dónde? ¿cuándo? → ¡sorpresa! → risas */
export const S6Surprise: React.FC = () => {
  const f = useCurrentFrame();
  const spots = [
    [820, 700, -60], [250, 640, 50], [860, 1050, -80], [230, 1080, 70], [800, 560, -30], [300, 900, 60],
  ];
  const k = Math.floor((f - 29) / 16);
  const sp = spots[((k % spots.length) + spots.length) % spots.length];
  const laughing = f > 211;
  const expr = laughing ? "laugh" : f > 82 ? "surprised" : "neutral";
  return (
    <Bg tint={laughing ? "#6a1650" : "#4f1d3b"}>
      <Cam shakes={[164, 211]}>
        <Title at={20} y={140} text="¿Dónde? ¿Cuándo?" size={92} accent={["¿Dónde?", "¿Cuándo?"]} accentColor={C.yellow} out={160} />
        <At x={540} y={850}>
          <Tito expr={expr} laughing={laughing} width={480} look={Math.sin(f / 6)} />
        </At>
        {f > 29 && f < 164 ? (
          <At x={sp[0]} y={sp[1]} style={{ rotate: `${sp[2]}deg`, scale: String(springIn(f, 29 + k * 16, 8, 8)) }}>
            <Hand width={170} skin="#ffc48c" sleeve="#3f7cff" wiggle={22} speed={1.5} />
          </At>
        ) : null}
        {f >= 164 ? (
          <At x={780} y={1000} style={{ rotate: "-60deg" }}>
            <Hand width={200} skin="#ffc48c" sleeve="#3f7cff" wiggle={30} speed={1.8} />
          </At>
        ) : null}
        {[0, 1, 2, 3].map((i) => (
          <At key={i} x={540 + Math.cos(f / 15 + (i * Math.PI) / 2) * 400} y={850 + Math.sin(f / 15 + (i * Math.PI) / 2) * 420} style={{ scale: String(springIn(f, 82 + i * 6, 14, 7) * (1 - ramp(f, 160, 168))) }}>
            <QMark size={90} color={[C.yellow, C.cyan, C.pink, C.green][i]} />
          </At>
        ))}
        <At x={540} y={360} style={{ scale: String(springIn(f, 164, 14, 6) * (1 - ramp(f, 205, 215))), rotate: "-6deg" }}>
          <Burst size={560}>
            <div style={{ fontSize: 84, fontWeight: 800, color: "#b8326e" }}>¡SORPRESA!</div>
          </Burst>
        </At>
        <LaughBurst at={211} x={540} y={800} n={14} />
      </Cam>
      <Flash at={164} />
      <Sfx at={29} s="whoosh" v={0.3} />
      {[29, 45, 61, 77, 93, 109, 125, 141].map((t) => (
        <Sfx key={t} at={t} s="pop" v={0.35} />
      ))}
      <Sfx at={82} s="boing" v={0.4} />
      <Sfx at={164} s="thud" v={0.7} />
      <Sfx at={166} s="sparkle" v={0.4} />
      <Sfx at={211} s="tickle" v={0.5} />
    </Bg>
  );
};

/* 7 · Experimento de 1999 con un robot y retraso de 0,2 s */
export const S7Robot: React.FC = () => {
  const f = useCurrentFrame();
  const year = Math.round(interpolate(f, [34, 80], [1950, 1999], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const intro = 1 - ramp(f, 108, 120);
  const scene = ramp(f, 112, 135);
  const delayed = f > 276;
  const lever = (t: number) => Math.sin(t / 5) * 20;
  const lag = delayed ? Math.min(6, (f - 276) / 4) : 0;
  const laughing = f > 355;
  return (
    <Bg tint={laughing ? "#1d5f3b" : "#1d4f3b"}>
      <Cam shakes={[355]}>
        {/* Tarjeta de introducción */}
        <At x={540} y={760} style={{ opacity: intro, scale: String(springIn(f, 0, 20, 10)) }}>
          <Flask size={220} />
          <div style={{ marginTop: 30 }}>
            <Chip color={C.green} size={54}>EXPERIMENTO REAL</Chip>
          </div>
          <div style={{ fontSize: 210, fontWeight: 800, lineHeight: 1, marginTop: 40, textShadow: "0 10px 0 rgba(0,0,0,0.3)" }}>{year}</div>
          <div style={{ fontSize: 60, fontWeight: 800, color: C.dim }}>Londres</div>
        </At>
        {/* Escena del robot */}
        <div style={{ opacity: scene }}>
          <Title at={118} y={150} text={delayed ? "Con retraso…" : "Cosquillas con un robot"} size={80} accent={["retraso…", "robot"]} accentColor={C.yellow} />
          <At x={lerp(-200, 280, scene)} y={880}>
            <Tito expr={laughing ? "laugh" : "neutral"} laughing={laughing} width={380} arms="down" />
          </At>
          {/* palanca que Tito controla */}
          <At x={lerp(-100, 300, scene)} y={1230}>
            <svg width={200} height={170} viewBox="0 0 200 170" style={{ overflow: "visible" }}>
              <g transform={`rotate(${lever(f)} 100 110)`}>
                <line x1={100} y1={110} x2={100} y2={20} stroke="#dcd3f0" strokeWidth={14} strokeLinecap="round" />
                <circle cx={100} cy={20} r={24} fill={C.pink} stroke="#b8326e" strokeWidth={6} />
              </g>
              <rect x={30} y={100} width={140} height={60} rx={18} fill="#5d6f94" stroke="#4a5a7a" strokeWidth={6} />
            </svg>
          </At>
          <At x={lerp(1300, 800, scene)} y={880}>
            <Robot width={360} armAngle={lever(f - lag * 2.5)} />
          </At>
          <At x={540} y={1330} style={{ scale: String(springIn(f, 276, 16, 7)) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Timer sweep={ramp(f, 280, 320)} />
              <Chip color={C.yellow} size={70}>+0,2 s</Chip>
            </div>
          </At>
          <LaughBurst at={355} x={280} y={800} n={14} />
          <At x={540} y={480} style={{ scale: String(springIn(f, 360, 16, 7)) }}>
            <Chip color={C.pink} size={66}>¡SÍ HAY COSQUILLAS!</Chip>
          </At>
        </div>
      </Cam>
      {[36, 44, 52, 60, 68, 76].map((t) => (
        <Sfx key={t} at={t} s="click" v={0.4} />
      ))}
      <Sfx at={80} s="ding" v={0.4} />
      <Sfx at={112} s="whoosh" v={0.4} />
      <Sfx at={128} s="robot" v={0.45} />
      <Sfx at={276} s="ding" v={0.45} />
      <Sfx at={290} s="rise" v={0.3} />
      <Sfx at={355} s="tickle" v={0.5} />
      <Sfx at={360} s="sparkle" v={0.45} />
    </Bg>
  );
};

/* 8 · Tú vs. fuera → nadie puede hacerse cosquillas solo */
export const S8Outro: React.FC = () => {
  const f = useCurrentFrame();
  const split = ramp(f, 29, 50);
  const away = ramp(f, 134, 150);
  const panel = (side: -1 | 1) => (
    <div
      style={{
        position: "absolute",
        top: 620,
        width: 440,
        height: 640,
        left: side < 0 ? 70 : 570,
        translate: `${side * (1 - split) * 600 + side * away * 700}px 0`,
        background: side < 0 ? "rgba(63,224,255,0.14)" : "rgba(255,95,162,0.16)",
        border: `5px solid ${side < 0 ? C.cyan : C.pink}`,
        borderRadius: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-around",
        padding: 30,
      }}
    >
      <div style={{ fontSize: 76, fontWeight: 800, color: side < 0 ? C.cyan : C.pink }}>{side < 0 ? "TÚ" : "FUERA"}</div>
      <div style={{ rotate: side < 0 ? "20deg" : "-20deg" }}>
        <Hand width={170} skin={side < 0 ? "#ff7eb6" : "#ffc48c"} sleeve={side < 0 ? "#ff7eb6" : "#3f7cff"} wiggle={side < 0 ? 4 : 26} speed={1.4} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, textAlign: "center", color: C.white }}>
        {side < 0 ? "Señal bajita" : "¡ALERTA!"}
      </div>
    </div>
  );
  return (
    <Bg tint="#3a1460">
      <Cam shakes={[161]}>
        <At x={540} y={380} style={{ scale: String(springIn(f, 0, 20, 10) * (1 - away)) }}>
          <Brain width={380} highlight={1} pulse />
        </At>
        {panel(-1)}
        {panel(1)}
        <Title at={150} y={230} text="Nadie puede hacerse cosquillas solo" size={100} accent={["Nadie", "solo"]} accentColor={C.yellow} />
        <At x={540} y={1100} style={{ scale: String(springIn(f, 165, 22, 9)) }}>
          <Tito expr="wink" width={420} arms="up" />
        </At>
        {f > 165
          ? new Array(26).fill(0).map((_, i) => {
              const t = f - 165;
              const x = (i * 97) % 1080;
              const y = -50 + t * (8 + (i % 5) * 2) - (i % 7) * 60;
              return (
                <div key={i} style={{ position: "absolute", left: x, top: y, width: 22, height: 34, borderRadius: 6, background: [C.yellow, C.pink, C.cyan, C.green][i % 4], rotate: `${t * (5 + (i % 4) * 3)}deg` }} />
              );
            })
          : null}
      </Cam>
      <Sfx at={2} s="pop" />
      <Sfx at={29} s="whoosh" v={0.4} />
      <Sfx at={134} s="whoosh" v={0.4} />
      <Sfx at={150} s="pop" />
      <Sfx at={165} s="sparkle" v={0.5} />
      <Sfx at={170} s="boing" v={0.35} />
    </Bg>
  );
};
