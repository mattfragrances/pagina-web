import { Composition } from "remotion";
import { CosquillasVideo } from "./CosquillasVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Cosquillas"
      component={CosquillasVideo}
      durationInFrames={1890}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
