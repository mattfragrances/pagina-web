import { Composition, Still } from "remotion";
import { CobradorVideo, COBRADOR_FRAMES } from "./cobrador/CobradorVideo";
import { TitoPerfil } from "./perfil/TitoPerfil";
import { PortadaCosquillas } from "./portadas/PortadaCosquillas";
import { CosquillasVideo } from "./CosquillasVideo";
import { BostezoVideo } from "./bostezo/BostezoVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Cosquillas"
        component={CosquillasVideo}
        durationInFrames={2148}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Bostezo"
        component={BostezoVideo}
        durationInFrames={2018}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still
        id="TitoPerfil-Morado"
        component={TitoPerfil}
        width={1080}
        height={1080}
        defaultProps={{ bg1: "#7a2fd0", bg2: "#1b0b3a", color: "#ff7eb6", expr: "wink" }}
      />
      <Still
        id="TitoPerfil-Turquesa"
        component={TitoPerfil}
        width={1080}
        height={1080}
        defaultProps={{ bg1: "#2fd0c8", bg2: "#0b2a3a", color: "#ff7eb6", expr: "smile" }}
      />
      <Still
        id="TitoPerfil-Amarillo"
        component={TitoPerfil}
        width={1080}
        height={1080}
        defaultProps={{ bg1: "#ffd23f", bg2: "#ff5f6d", color: "#ff7eb6", expr: "laugh" }}
      />
      <Composition
        id="Cobrador"
        component={CobradorVideo}
        durationInFrames={COBRADOR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still id="Portada-Cosquillas" component={PortadaCosquillas} width={1080} height={1920} />
    </>
  );
};
