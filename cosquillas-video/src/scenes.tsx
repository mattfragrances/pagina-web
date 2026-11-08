import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Bg, C, Col, Emoji, H, Meter, P, Pop, Reveal, Wiggle } from "./ui";

export const Hook: React.FC = () => (
  <Bg>
    <Col gap={60}>
      <Pop>
        <Wiggle amount={18} speed={0.9}>
          <Emoji size={300}>🤭</Emoji>
        </Wiggle>
      </Pop>
      <Reveal delay={10}>
        <H size={104}>
          ¿Por qué <span style={{ color: C.pink }}>NO</span> puedes hacerte cosquillas a ti mismo?
        </H>
      </Reveal>
    </Col>
  </Bg>
);

export const TryIt: React.FC = () => (
  <Bg tint="#2a1f5c">
    <Col gap={70}>
      <Reveal>
        <H size={92}>Inténtalo ahora mismo…</H>
      </Reveal>
      <Pop delay={30}>
        <Emoji>🤚😐</Emoji>
      </Pop>
      <Reveal delay={45}>
        <P size={60}>Nada. Cero. Ni una risita.</P>
      </Reveal>
      <Reveal delay={100}>
        <H size={84} color={C.yellow}>
          Pero si otra persona lo hace…
        </H>
      </Reveal>
      <Pop delay={125}>
        <Wiggle amount={14} speed={1.2}>
          <Emoji>🤣</Emoji>
        </Wiggle>
      </Pop>
    </Col>
  </Bg>
);

export const Culprit: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Bg tint="#123a5c">
      <Col gap={60}>
        <Reveal>
          <P size={60}>El culpable está en tu cabeza:</P>
        </Reveal>
        <Pop delay={20}>
          <div
            style={{
              borderRadius: 999,
              boxShadow: `0 0 ${interpolate(Math.sin(frame / 8), [-1, 1], [30, 110])}px ${C.cyan}`,
              padding: 40,
            }}
          >
            <Emoji size={300}>🧠</Emoji>
          </div>
        </Pop>
        <Reveal delay={45}>
          <H size={120} color={C.cyan}>
            El cerebelo
          </H>
        </Reveal>
        <Reveal delay={80}>
          <P size={56}>
            Una zona en la parte trasera del cerebro que coordina tus movimientos… y los{" "}
            <b style={{ color: C.white }}>predice</b>.
          </P>
        </Reveal>
      </Col>
    </Bg>
  );
};

const Box: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <div
    style={{
      border: `5px solid ${color}`,
      borderRadius: 36,
      padding: "28px 40px",
      fontSize: 54,
      fontWeight: 800,
      background: "rgba(0,0,0,0.25)",
      width: 820,
    }}
  >
    {children}
  </div>
);

export const Prediction: React.FC = () => (
  <Bg tint="#1d3b4f">
    <Col gap={40}>
      <Reveal>
        <H size={88}>Cuando te mueves…</H>
      </Reveal>
      <Pop delay={25}>
        <Box color={C.yellow}>🧠 Tu cerebro da la orden: “¡mueve los dedos!”</Box>
      </Pop>
      <Reveal delay={55}>
        <Emoji size={110}>⬇️</Emoji>
      </Reveal>
      <Pop delay={70}>
        <Box color={C.cyan}>📋 Y envía una COPIA al cerebelo</Box>
      </Pop>
      <Reveal delay={105}>
        <Emoji size={110}>⬇️</Emoji>
      </Reveal>
      <Pop delay={120}>
        <Box color={C.green}>🔮 Que predice exactamente qué vas a sentir</Box>
      </Pop>
      <Reveal delay={190}>
        <P size={52}>Todo en milisegundos, antes de que te toques.</P>
      </Reveal>
    </Col>
  </Bg>
);

export const Cancel: React.FC = () => (
  <Bg tint="#3b1d4f">
    <Col gap={60}>
      <Reveal>
        <H size={88}>Predicción = Sensación</H>
      </Reveal>
      <Pop delay={20}>
        <Emoji size={200}>🔮 🟰 🖐️</Emoji>
      </Pop>
      <Reveal delay={50}>
        <P size={58}>
          Como ya sabía lo que venía, tu cerebro <b style={{ color: C.white }}>apaga el volumen</b>{" "}
          de la sensación.
        </P>
      </Reveal>
      <Reveal delay={90}>
        <Meter label="Cosquillas 🖐️ tú" from={100} to={12} start={110} color={C.pink} />
      </Reveal>
      <Reveal delay={170}>
        <H size={72} color={C.yellow}>
          Sin sorpresa, no hay cosquillas.
        </H>
      </Reveal>
    </Col>
  </Bg>
);

export const Others: React.FC = () => (
  <Bg tint="#4f1d3b">
    <Col gap={60}>
      <Reveal>
        <H size={88}>Pero cuando te toca otra persona…</H>
      </Reveal>
      <Pop delay={30}>
        <Wiggle amount={12} speed={1.4}>
          <Emoji size={220}>🫵❓</Emoji>
        </Wiggle>
      </Pop>
      <Reveal delay={55}>
        <P size={58}>
          Tu cerebro <b style={{ color: C.white }}>no puede predecir</b> dónde ni cuándo. Es
          inesperado.
        </P>
      </Reveal>
      <Reveal delay={100}>
        <Meter label="Cosquillas 🫵 otros" from={0} to={100} start={115} color={C.green} />
      </Reveal>
      <Pop delay={170}>
        <Wiggle amount={16} speed={1.6}>
          <Emoji size={180}>😂😂😂</Emoji>
        </Wiggle>
      </Pop>
    </Col>
  </Bg>
);

export const Robot: React.FC = () => (
  <Bg tint="#1d4f3b">
    <Col gap={55}>
      <Reveal>
        <P size={56}>🔬 Un experimento real (Univ. College London, 1999)</P>
      </Reveal>
      <Pop delay={25}>
        <Emoji size={220}>🤖🪶</Emoji>
      </Pop>
      <Reveal delay={45}>
        <P size={56}>
          La gente se hacía cosquillas <b style={{ color: C.white }}>a través de un robot</b>…
        </P>
      </Reveal>
      <Reveal delay={95}>
        <H size={80} color={C.yellow}>
          …con un retraso de solo 0,2 s
        </H>
      </Reveal>
      <Reveal delay={140}>
        <Meter label="Cosquillas con retraso" from={12} to={70} start={150} color={C.yellow} />
      </Reveal>
      <Reveal delay={195}>
        <P size={52}>¡Engañar a la predicción hacía que sí sintieran cosquillas!</P>
      </Reveal>
    </Col>
  </Bg>
);

export const Outro: React.FC = () => (
  <Bg>
    <Col gap={60}>
      <Reveal>
        <P size={58}>Así tu cerebro distingue</P>
      </Reveal>
      <Reveal delay={15}>
        <H size={100}>
          lo que haces <span style={{ color: C.cyan }}>tú</span>
          <br />
          de lo que viene de <span style={{ color: C.pink }}>fuera</span>.
        </H>
      </Reveal>
      <Reveal delay={60}>
        <P size={54}>Por eso no te asustas cada vez que te rascas la nariz. 👃</P>
      </Reveal>
      <Pop delay={110}>
        <Wiggle amount={10} speed={0.8}>
          <Emoji size={200}>🧠✨</Emoji>
        </Wiggle>
      </Pop>
    </Col>
  </Bg>
);
