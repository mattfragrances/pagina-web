import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Cancel, Culprit, Hook, Others, Outro, Prediction, Robot, TryIt } from "./scenes";

// 8 escenas = 1905 frames - 7 transiciones de 15 frames = 1800 frames (60 s a 30 fps)
export const CosquillasVideo: React.FC = () => (
  <TransitionSeries name="Escenas">
    <TransitionSeries.Sequence name="Gancho" durationInFrames={165}>
      <Hook />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Inténtalo" durationInFrames={195}>
      <TryIt />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Cerebelo" durationInFrames={240}>
      <Culprit />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Predicción" durationInFrames={300}>
      <Prediction />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Cancelación" durationInFrames={285}>
      <Cancel />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Otra persona" durationInFrames={255}>
      <Others />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Experimento" durationInFrames={255}>
      <Robot />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Cierre" durationInFrames={210}>
      <Outro />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
