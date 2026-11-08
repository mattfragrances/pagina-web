import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { cube } from "@remotion/transitions/cube";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { Captions, Sfx } from "./fx";
import { CtaFinal } from "./cta";
import { S1Hook, S2Others, S3Cerebellum, S4Copy, S5Cancel, S6Surprise, S7Robot, S8Outro } from "./scenes";

/*
 * Las duraciones están sincronizadas con la voz en off (public/voz/voz-60s.mp3).
 * 8 escenas (1926 frames) − 7 transiciones de 18 frames = 1800 frames = 60 s,
 * más la tarjeta final con voz (366 frames, entra con una transición de 18) = 2148 frames ≈ 71,6 s.
 */
export const CosquillasVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#140b2e" }}>
    <TransitionSeries name="Escenas">
      <TransitionSeries.Sequence name="1 Gancho" durationInFrames={162}>
        <S1Hook />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="2 Otra persona" durationInFrames={163}>
        <S2Others />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={clockWipe({ width: 1080, height: 1920 })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="3 Cerebelo" durationInFrames={241}>
        <S3Cerebellum />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={cube({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="4 Copia" durationInFrames={230}>
        <S4Copy />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom-left" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="5 Volumen" durationInFrames={228}>
        <S5Cancel />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={flip({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="6 Sorpresa" durationInFrames={260}>
        <S6Surprise />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={cube({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="7 Robot" durationInFrames={406}>
        <S7Robot />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={clockWipe({ width: 1080, height: 1920 })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="8 Cierre" durationInFrames={236}>
        <S8Outro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="9 Llamada a la acción" durationInFrames={366}>
        <CtaFinal />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    {/* whoosh en cada transición */}
    {[144, 289, 512, 724, 934, 1176, 1564, 1782].map((t) => (
      <Sfx key={t} at={t - 2} s="whoosh" v={0.35} />
    ))}

    <Audio src={staticFile("voz/voz-60s.mp3")} volume={1} />

    <Captions
      cues={[
        { from: 0, end: 75, text: "¿Alguna vez intentaste hacerte cosquillas a ti mismo?" },
        { from: 99, end: 117, text: "No funciona." },
        { from: 140, end: 150, text: "¿Por qué?" },
        { from: 173, end: 236, text: "Pero si alguien más te toca las costillas..." },
        { from: 252, end: 288, text: "¡no puedes parar de reír!" },
        { from: 315, end: 365, text: "El responsable es tu cerebelo:" },
        { from: 384, end: 476, text: "una zona en la parte de atrás del cerebro que coordina tus movimientos..." },
        { from: 491, end: 512, text: "y los predice." },
        { from: 543, end: 600, text: "Cada vez que mueves la mano," },
        { from: 600, end: 651, text: "tu cerebro envía una copia de esa orden al cerebelo," },
        { from: 663, end: 731, text: "que calcula exactamente lo que vas a sentir." },
        { from: 755, end: 810, text: "Como la sensación coincide con la predicción," },
        { from: 822, end: 866, text: "tu cerebro le baja el volumen." },
        { from: 884, end: 939, text: "Sin sorpresa, no hay cosquillas." },
        { from: 963, end: 1007, text: "Pero cuando otra persona te toca," },
        { from: 1016, end: 1082, text: "tu cerebro no sabe ni dónde ni cuándo." },
        { from: 1098, end: 1129, text: "Es una sorpresa total..." },
        { from: 1145, end: 1176, text: "y ahí llegan las risas." },
        { from: 1210, end: 1281, text: "En un experimento de 1999," },
        { from: 1294, end: 1360, text: "científicos de Londres hicieron que personas" },
        { from: 1360, end: 1421, text: "se dieran cosquillas a través de un robot." },
        { from: 1452, end: 1520, text: "Con un retraso de solo dos décimas de segundo..." },
        { from: 1531, end: 1570, text: "¡sí sentían cosquillas!" },
        { from: 1593, end: 1679, text: "Así tu cerebro distingue lo que haces tú de lo que viene de fuera." },
        { from: 1702, end: 1716, text: "Por eso," },
        { from: 1725, end: 1778, text: "nadie puede hacerse cosquillas solo." },
      ]}
    />
  </AbsoluteFill>
);
