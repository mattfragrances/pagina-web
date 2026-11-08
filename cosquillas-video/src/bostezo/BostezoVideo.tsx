import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { cube } from "@remotion/transitions/cube";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { Captions, Sfx } from "../fx";
import { CtaFinal } from "../cta";
import { B1Hook, B2Gland, B3Drain, B4Yawn, B5Squeeze, B6Clog, B7Overflow, B8Normal } from "./scenes";

/*
 * Duraciones sincronizadas con la voz en off (public/voz/voz-bostezo.mp3, 54,9 s).
 * 9 secuencias (2162 frames) − 8 transiciones de 18 frames = 2018 frames ≈ 67,3 s.
 */
export const BostezoVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#140b2e" }}>
    <TransitionSeries name="Escenas">
      <TransitionSeries.Sequence name="1 Gancho" durationInFrames={225}>
        <B1Hook />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={clockWipe({ width: 1080, height: 1920 })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="2 Glándula" durationInFrames={298}>
        <B2Gland />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="3 Desagüe" durationInFrames={203}>
        <B3Drain />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={cube({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="4 Bostezo" durationInFrames={252}>
        <B4Yawn />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={flip({ direction: "from-left" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="5 Esponja" durationInFrames={214}>
        <B5Squeeze />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-top-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="6 Atasco" durationInFrames={212}>
        <B6Clog />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={cube({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="7 Desborde" durationInFrames={166}>
        <B7Overflow />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="8 Es normal" durationInFrames={226}>
        <B8Normal />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 18 })} />
      <TransitionSeries.Sequence name="9 Llamada a la acción" durationInFrames={366}>
        <CtaFinal />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    {[207, 487, 672, 906, 1102, 1296, 1444, 1652].map((t) => (
      <Sfx key={t} at={t - 2} s="whoosh" v={0.35} />
    ))}

    <Audio src={staticFile("voz/voz-bostezo.mp3")} />

    <Captions
      cues={[
        { from: 0, end: 115, text: "¿Te has dado cuenta de que cuando bostezas se te llenan los ojos de lágrimas?" },
        { from: 139, end: 163, text: "No estás triste..." },
        { from: 174, end: 211, text: "Entonces, ¿qué pasa?" },
        { from: 235, end: 300, text: "Tus ojos fabrican lágrimas todo el tiempo," },
        { from: 300, end: 361, text: "para mantenerse húmedos y limpios." },
        { from: 378, end: 425, text: "Las produce la glándula lagrimal," },
        { from: 433, end: 494, text: "justo encima de cada ojo, hacia afuera." },
        { from: 516, end: 570, text: "Normalmente, esas lágrimas se escurren" },
        { from: 570, end: 630, text: "por unos agujeritos en la esquina del ojo..." },
        { from: 648, end: 678, text: "y bajan hasta tu nariz." },
        { from: 701, end: 780, text: "Pero un bostezo es un estiramiento enorme de la cara." },
        { from: 800, end: 839, text: "Abres la boca al máximo," },
        { from: 847, end: 914, text: "subes las mejillas y aprietas los ojos." },
        { from: 934, end: 1001, text: "Esos músculos presionan la glándula lagrimal," },
        { from: 1011, end: 1054, text: "como cuando exprimes una esponja..." },
        { from: 1067, end: 1111, text: "y salen más lágrimas de golpe." },
        { from: 1130, end: 1155, text: "Y al mismo tiempo," },
        { from: 1164, end: 1220, text: "la cara apretada dificulta el desagüe." },
        { from: 1239, end: 1308, text: "Las lágrimas no pueden bajar a la nariz tan rápido." },
        { from: 1322, end: 1340, text: "Resultado:" },
        { from: 1354, end: 1419, text: "más lágrimas entrando, menos saliendo..." },
        { from: 1431, end: 1454, text: "¡y se desbordan!" },
        { from: 1472, end: 1485, text: "Por cierto," },
        { from: 1494, end: 1581, text: "no a todo el mundo le pasa, y es completamente normal." },
        { from: 1600, end: 1647, text: "¿Y a que ya te dieron ganas de bostezar?" },
      ]}
    />
  </AbsoluteFill>
);
