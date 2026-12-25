/* Mundo 3D de «El Cobrador»: personajes y escenarios hechos con primitivas de Three.js. */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";

type V3 = [number, number, number];

/* ---------- Cámara ---------- */

/** Coloca la cámara en cada frame. */
export const CameraRig: React.FC<{ pos: V3; look: V3; fov?: number; roll?: number }> = ({
  pos,
  look,
  fov = 45,
  roll = 0,
}) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...pos);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(...look);
    cam.fov = fov;
    cam.near = 0.05;
    cam.far = 200;
    cam.updateProjectionMatrix();
  });
  return null;
};

/* ---------- Materiales ---------- */

const Mat: React.FC<{ c: string; r?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.75, e, ei = 0, o }) => (
  <meshStandardMaterial
    color={c}
    roughness={r}
    metalness={0.05}
    emissive={e ?? "#000000"}
    emissiveIntensity={ei}
    transparent={o !== undefined}
    opacity={o ?? 1}
  />
);

/* ---------- Persona ---------- */

export type Pose = "rest" | "mouth" | "point" | "pinch" | "reach" | "grab";
export type Face = "neutral" | "scared" | "hold" | "yell" | "smirk" | "blank";

export type PersonProps = {
  pos?: V3;
  ry?: number;
  seated?: boolean;
  skin?: string;
  top?: string;
  pants?: string;
  hair?: string;
  hairStyle?: "short" | "bun" | "long";
  pose?: Pose;
  /** pose del brazo derecho, si difiere */
  poseR?: Pose;
  face?: Face;
  headY?: number;
  headX?: number;
  /** 0→1 temblor */
  tremble?: number;
  /** vapor al respirar */
  breath?: boolean;
  seed?: number;
  scale?: number;
  lean?: number;
};

/** Cápsula entre dos puntos. */
const Limb: React.FC<{ a: V3; b: V3; r: number; c: string }> = ({ a, b, r, c }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <capsuleGeometry args={[r, Math.max(0.01, len - r), 4, 10]} />
      <Mat c={c} />
    </mesh>
  );
};

/** Puntos (codo, mano) relativos al hombro para cada pose. side: -1 izquierda, 1 derecha. */
const armPoints = (p: Pose, side: number, y: number): { e: V3; h: V3 } => {
  const x = side * 0.25;
  switch (p) {
    case "mouth":
      return { e: [side * 0.3, y - 0.2, 0.2], h: [side * 0.04, y + 0.25, 0.19] };
    case "point":
      return { e: [side * 0.27, y - 0.02, 0.28], h: [side * 0.24, y + 0.06, 0.6] };
    case "pinch":
      return { e: [side * 0.33, y - 0.24, 0.12], h: [side * 0.5, y - 0.2, 0.22] };
    case "reach":
      return { e: [side * 0.3, y - 0.04, 0.26], h: [side * 0.33, y + 0.02, 0.56] };
    case "grab":
      return { e: [side * 0.32, y - 0.16, 0.2], h: [side * 0.42, y - 0.12, 0.46] };
    default:
      return { e: [x * 1.12, y - 0.28, 0.08], h: [side * 0.17, y - 0.36, 0.32] };
  }
};

const Arm: React.FC<{ side: 1 | -1; pose: Pose; top: string; skin: string; y: number; shake: number }> = ({
  side,
  pose,
  top,
  skin,
  y,
  shake,
}) => {
  const sh: V3 = [side * 0.25, y, 0];
  const { e, h } = armPoints(pose, side, y);
  const hand: V3 = [h[0] + shake, h[1] + shake * 0.5, h[2]];
  return (
    <group>
      <Limb a={sh} b={e} r={0.065} c={top} />
      <Limb a={e} b={hand} r={0.055} c={top} />
      <mesh position={hand}>
        <sphereGeometry args={[0.058, 12, 10]} />
        <Mat c={skin} r={0.6} />
      </mesh>
    </group>
  );
};

const FaceMesh: React.FC<{ face: Face; skin: string }> = ({ face, skin }) => {
  const f = useCurrentFrame();
  const blink = (f + 37) % 110 > 105 ? 0.15 : 1;
  const wide = face === "scared" || face === "hold" || face === "yell";
  const eyeR = wide ? 0.028 : 0.024;
  const browY = wide ? 0.085 : face === "smirk" ? 0.06 : 0.07;
  const browRot = face === "smirk" ? 0.35 : wide ? -0.15 : 0;
  if (face === "blank") return null;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.052, 0.025, 0.118]}>
          <mesh scale={[1, blink, 0.6]}>
            <sphereGeometry args={[eyeR, 14, 10]} />
            <Mat c="#f4efe6" r={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.012]} scale={[1, blink, 1]}>
            <sphereGeometry args={[eyeR * (wide ? 0.42 : 0.55), 10, 8]} />
            <Mat c="#2a1a10" r={0.2} />
          </mesh>
          <mesh position={[0, browY - 0.025, 0.006]} rotation={[0, 0, s * browRot]}>
            <boxGeometry args={[0.05, 0.011, 0.01]} />
            <Mat c="#3a2418" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.01, 0.138]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.018, 0.05, 8]} />
        <Mat c={skin} />
      </mesh>
      {face === "yell" ? (
        <mesh position={[0, -0.065, 0.122]} scale={[1, 1.4, 0.5]}>
          <sphereGeometry args={[0.03, 12, 10]} />
          <Mat c="#3a0d0d" />
        </mesh>
      ) : face === "scared" ? (
        <mesh position={[0, -0.065, 0.124]} scale={[1.2, 0.8, 0.4]}>
          <sphereGeometry args={[0.022, 12, 10]} />
          <Mat c="#3a0d0d" />
        </mesh>
      ) : face === "smirk" ? (
        <mesh position={[0.01, -0.06, 0.126]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.06, 0.01, 0.01]} />
          <Mat c="#5a1d1d" />
        </mesh>
      ) : (
        <mesh position={[0, -0.062, 0.127]}>
          <boxGeometry args={[0.045, 0.009, 0.01]} />
          <Mat c="#5a1d1d" />
        </mesh>
      )}
      {face === "hold"
        ? [-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.06, -0.045, 0.09]}>
              <sphereGeometry args={[0.04, 12, 10]} />
              <Mat c={skin} />
            </mesh>
          ))
        : null}
    </group>
  );
};

/** Vapor que sale de la boca (en coordenadas de la cabeza). */
export const Breath: React.FC<{ seed?: number }> = ({ seed = 0 }) => {
  const f = useCurrentFrame();
  return (
    <group position={[0, -0.06, 0.16]}>
      {[0, 1, 2, 3].map((i) => {
        const t = ((f + seed * 13 + i * 12) % 48) / 48;
        return (
          <mesh key={i} position={[(random(`b${seed}${i}`) - 0.5) * 0.05, t * 0.12, t * 0.35]} scale={0.035 + t * 0.16}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#e8f0ff" transparent opacity={(1 - t) * 0.55} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Person: React.FC<PersonProps> = ({
  pos = [0, 0, 0],
  ry = 0,
  seated = true,
  skin = "#c98d63",
  top = "#5d6fa8",
  pants = "#2b3148",
  hair = "#2a1a12",
  hairStyle = "short",
  pose = "rest",
  poseR,
  face = "neutral",
  headY = 0,
  headX = 0,
  tremble = 0,
  breath = false,
  seed = 0,
  scale = 1,
  lean = 0,
}) => {
  const f = useCurrentFrame();
  const hip = seated ? 0.52 : 0.92;
  const torsoY = hip + 0.36;
  const shake = tremble * Math.sin(f * 2.1 + seed) * 0.03;
  const breathe = Math.sin(f / 18 + seed) * 0.008;
  const pR = poseR ?? pose;
  return (
    <group position={pos} rotation={[0, ry, 0]} scale={scale}>
      {/* piernas */}
      {[-1, 1].map((s) =>
        seated ? (
          <group key={s}>
            <mesh position={[s * 0.1, hip, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.08, 0.3, 4, 10]} />
              <Mat c={pants} />
            </mesh>
            <mesh position={[s * 0.1, 0.27, 0.36]}>
              <capsuleGeometry args={[0.07, 0.34, 4, 10]} />
              <Mat c={pants} />
            </mesh>
            <mesh position={[s * 0.1, 0.05, 0.42]}>
              <boxGeometry args={[0.11, 0.08, 0.22]} />
              <Mat c="#1b1b22" />
            </mesh>
          </group>
        ) : (
          <group key={s}>
            <mesh position={[s * 0.1, 0.62, 0]}>
              <capsuleGeometry args={[0.08, 0.36, 4, 10]} />
              <Mat c={pants} />
            </mesh>
            <mesh position={[s * 0.1, 0.24, 0]}>
              <capsuleGeometry args={[0.07, 0.34, 4, 10]} />
              <Mat c={pants} />
            </mesh>
            <mesh position={[s * 0.1, 0.04, 0.05]}>
              <boxGeometry args={[0.11, 0.08, 0.22]} />
              <Mat c="#1b1b22" />
            </mesh>
          </group>
        ),
      )}
      <mesh position={[0, hip + 0.02, 0]}>
        <boxGeometry args={[0.36, 0.16, 0.24]} />
        <Mat c={pants} />
      </mesh>
      {/* torso */}
      <group position={[shake, 0, 0]} rotation={[lean, 0, 0]}>
        <mesh position={[0, torsoY, 0]} scale={[1.18, 1 + breathe, 0.78]}>
          <capsuleGeometry args={[0.2, 0.3, 6, 14]} />
          <Mat c={top} r={0.9} />
        </mesh>
        {/* capucha */}
        <mesh position={[0, torsoY + 0.24, -0.1]} scale={[1.2, 0.7, 0.9]}>
          <sphereGeometry args={[0.15, 14, 10]} />
          <Mat c={top} r={0.9} />
        </mesh>
        {/* cordones */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.06, torsoY + 0.05, 0.158]}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
            <Mat c="#efe6d0" />
          </mesh>
        ))}
        <Arm side={-1} pose={pose} top={top} skin={skin} y={torsoY + 0.15} shake={shake * 2} />
        <Arm side={1} pose={pR} top={top} skin={skin} y={torsoY + 0.15} shake={-shake * 2} />
        {/* cuello + cabeza */}
        <mesh position={[0, torsoY + 0.29, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.1, 10]} />
          <Mat c={skin} />
        </mesh>
        <group position={[0, torsoY + 0.47, 0.01]} rotation={[headX, headY, shake]}>
          <mesh scale={[1, 1.15, 1.05]}>
            <sphereGeometry args={[0.135, 24, 18]} />
            <Mat c={skin} r={0.6} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.135, 0, -0.005]} scale={[0.4, 1, 0.7]}>
              <sphereGeometry args={[0.035, 10, 8]} />
              <Mat c={skin} />
            </mesh>
          ))}
          {/* pelo */}
          <mesh position={[0, 0.015, -0.012]} rotation={[-0.45, 0, 0]} scale={[1.06, 1.18, 1.1]}>
            <sphereGeometry args={[0.14, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            <Mat c={hair} r={0.95} />
          </mesh>
          {hairStyle === "bun" ? (
            <mesh position={[0, 0.13, -0.09]}>
              <sphereGeometry args={[0.06, 12, 10]} />
              <Mat c={hair} r={0.95} />
            </mesh>
          ) : null}
          {hairStyle === "long" ? (
            <mesh position={[0, -0.12, -0.08]}>
              <boxGeometry args={[0.28, 0.42, 0.1]} />
              <Mat c={hair} r={0.95} />
            </mesh>
          ) : null}
          <FaceMesh face={face} skin={skin} />
          {breath ? <Breath seed={seed} /> : null}
        </group>
      </group>
    </group>
  );
};

/* ---------- El Cobrador ---------- */

export const Cobrador: React.FC<{ pos?: V3; ry?: number; headY?: number; headTilt?: number; walk?: number; stoop?: number }> = ({
  pos = [0, 0, 0],
  ry = 0,
  headY = 0,
  headTilt = 0,
  walk = 0,
  stoop = 0.55,
}) => {
  const f = useCurrentFrame();
  const swing = Math.sin(walk * 6) * 0.35;
  const skin = "#b9b3ab";
  const coat = "#1c2236";
  const sway = Math.sin(f / 25) * 0.03;
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {/* piernas largas */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.13, 1.05, 0]} rotation={[s * swing, 0, 0]}>
          <mesh position={[0, -0.52, 0]}>
            <capsuleGeometry args={[0.07, 0.95, 4, 10]} />
            <Mat c="#11141f" />
          </mesh>
          <mesh position={[0, -1.02, 0.07]}>
            <boxGeometry args={[0.13, 0.07, 0.3]} />
            <Mat c="#08090d" />
          </mesh>
        </group>
      ))}
      {/* abrigo */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.26, 0.36, 0.75, 16, 1, true]} />
        <meshStandardMaterial color={coat} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* torso encorvado */}
      <group position={[0, 1.35, 0]} rotation={[stoop + sway, 0, 0]}>
        <mesh position={[0, 0.32, 0]} scale={[1.1, 1, 0.75]}>
          <capsuleGeometry args={[0.22, 0.45, 6, 14]} />
          <Mat c={coat} r={0.9} />
        </mesh>
        {/* botones */}
        {[0.15, 0.3, 0.45].map((y) => (
          <mesh key={y} position={[0, y, 0.17]}>
            <sphereGeometry args={[0.02, 8, 6]} />
            <Mat c="#9b8a5a" r={0.3} />
          </mesh>
        ))}
        {/* brazos largos */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.27, 0.55, 0]} rotation={[-stoop * 0.8 - s * swing * 0.5, 0, s * 0.08]}>
            <mesh position={[0, -0.32, 0]}>
              <capsuleGeometry args={[0.05, 0.55, 4, 10]} />
              <Mat c={coat} />
            </mesh>
            <mesh position={[0, -0.78, 0]}>
              <capsuleGeometry args={[0.04, 0.4, 4, 10]} />
              <Mat c={skin} />
            </mesh>
            {[-1, 0, 1].map((k) => (
              <mesh key={k} position={[k * 0.025, -1.08, 0.01]} rotation={[0.15, 0, k * 0.08]}>
                <cylinderGeometry args={[0.009, 0.006, 0.22, 6]} />
                <Mat c={skin} />
              </mesh>
            ))}
          </group>
        ))}
        {/* cuello largo */}
        <mesh position={[0, 0.72, 0.05]} rotation={[0.5, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.065, 0.3, 10]} />
          <Mat c={skin} />
        </mesh>
        {/* cabeza sin cara con una oreja enorme */}
        <group position={[0, 0.88, 0.16]} rotation={[-stoop + headTilt, headY, 0]}>
          <mesh scale={[0.9, 1.25, 1]}>
            <sphereGeometry args={[0.16, 24, 18]} />
            <Mat c={skin} r={0.55} />
          </mesh>
          {/* gorra de cobrador */}
          <mesh position={[0, 0.17, -0.01]}>
            <cylinderGeometry args={[0.15, 0.16, 0.08, 18]} />
            <Mat c="#141a2c" />
          </mesh>
          <mesh position={[0, 0.14, 0.13]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.2, 0.015, 0.1]} />
            <Mat c="#0b0e18" r={0.4} />
          </mesh>
          <mesh position={[0, 0.18, 0.15]}>
            <boxGeometry args={[0.05, 0.03, 0.01]} />
            <Mat c="#b89b4a" r={0.3} e="#3a2c0a" ei={0.5} />
          </mesh>
          {/* oreja: pabellón, hélice y conducto */}
          <group position={[0, -0.02, 0.14]} scale={[1, 1.45, 1]}>
            <mesh scale={[1, 1, 0.55]}>
              <torusGeometry args={[0.085, 0.032, 12, 28]} />
              <Mat c="#c99a8f" r={0.5} />
            </mesh>
            <mesh position={[0, 0, -0.01]} scale={[1, 1, 0.35]}>
              <sphereGeometry args={[0.085, 18, 12]} />
              <Mat c="#a8706a" r={0.5} />
            </mesh>
            <mesh position={[0.01, -0.01, 0.015]} scale={[0.7, 0.9, 0.5]}>
              <torusGeometry args={[0.04, 0.014, 10, 20]} />
              <Mat c="#b98278" r={0.5} />
            </mesh>
            <mesh position={[0.005, -0.015, 0.02]}>
              <sphereGeometry args={[0.018, 10, 8]} />
              <Mat c="#2a0f0f" />
            </mesh>
            <mesh position={[0, -0.1, 0.005]} scale={[1, 1.2, 0.6]}>
              <sphereGeometry args={[0.032, 12, 10]} />
              <Mat c="#c99a8f" r={0.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

/* ---------- Interior del camión ---------- */

export const ROWS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
export const SEAT_X = [-0.98, -0.55, 0.55, 0.98];

const Seat: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.44, 0.02]}>
      <boxGeometry args={[0.42, 0.1, 0.44]} />
      <Mat c="#26368a" r={0.8} />
    </mesh>
    <mesh position={[0, 0.82, -0.2]} rotation={[-0.12, 0, 0]}>
      <boxGeometry args={[0.42, 0.72, 0.09]} />
      <Mat c="#2b3d9a" r={0.8} />
    </mesh>
    <mesh position={[0, 1.2, -0.25]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.015, 0.015, 0.42, 6]} />
      <Mat c="#9aa3b8" r={0.3} />
    </mesh>
    <mesh position={[0, 0.2, 0.02]}>
      <boxGeometry args={[0.06, 0.4, 0.06]} />
      <Mat c="#3a3f52" />
    </mesh>
  </group>
);

/** Ventana con edificios de noche que pasan. */
const CityStrip: React.FC<{ side: 1 | -1; speed?: number }> = ({ side, speed = 0.12 }) => {
  const f = useCurrentFrame();
  const tex = useBuildingTexture();
  const offset = (f * speed) % 40;
  return (
    <group position={[side * 7, 0, 0]}>
      {new Array(14).fill(0).map((_, i) => {
        const h = 6 + random(`bh${i}${side}`) * 14;
        const w = 2.5 + random(`bw${i}${side}`) * 2.5;
        const z = ((i * 3 - offset + 400) % 42) - 21;
        return (
          <mesh key={i} position={[side * random(`bx${i}`) * 3, h / 2 - 2, z]}>
            <boxGeometry args={[w, h, 2.6]} />
            <meshStandardMaterial color="#0b1020" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.9} map={tex} />
          </mesh>
        );
      })}
    </group>
  );
};

let _tex: THREE.CanvasTexture | null = null;
export const useBuildingTexture = () =>
  useMemo(() => {
    if (_tex) return _tex;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#070a16";
    g.fillRect(0, 0, 128, 256);
    for (let y = 6; y < 256; y += 14) {
      for (let x = 6; x < 128; x += 14) {
        const r = random(`w${x}-${y}`);
        if (r < 0.45) {
          g.fillStyle = r < 0.08 ? "#9fc4ff" : r < 0.3 ? "#ffcf7a" : "#e8b45a";
          g.fillRect(x, y, 7, 9);
        }
      }
    }
    _tex = new THREE.CanvasTexture(c);
    _tex.wrapS = _tex.wrapT = THREE.RepeatWrapping;
    _tex.repeat.set(2, 3);
    _tex.colorSpace = THREE.SRGBColorSpace;
    return _tex;
  }, []);

export const BusInterior: React.FC<{ flicker?: number; doorOpen?: number; red?: number; lightK?: number }> = ({
  flicker = 0.15,
  doorOpen = 0,
  red = 0,
  lightK = 1,
}) => {
  const f = useCurrentFrame();
  const fl = random(`fl${Math.floor(f / 3)}`) < flicker ? 0.25 : 1;
  const k = fl * lightK;
  const L = 14;
  return (
    <group>
      <color attach="background" args={["#03050d"]} />
      <fog attach="fog" args={["#05081a", 4, 16]} />
      <hemisphereLight args={["#5a72ff", "#0a0c18", 0.55 * k]} />
      <ambientLight intensity={0.12} color="#3040a0" />
      {[-4, 0, 4].map((z) => (
        <pointLight key={z} position={[0, 2.15, z]} intensity={3.2 * k} distance={7} decay={1.6} color={red > 0.5 ? "#ff3030" : "#cfe0ff"} />
      ))}
      <pointLight position={[0, 1.8, -7]} intensity={2.5 * k} distance={6} color="#7fa0ff" />
      {/* piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[2.6, L + 4]} />
        <Mat c="#3a2c26" r={0.9} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.003, 0]}>
          <planeGeometry args={[0.04, L + 4]} />
          <Mat c="#c9a227" e="#5a4510" ei={0.4} />
        </mesh>
      ))}
      {/* techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.4, 0]}>
        <planeGeometry args={[2.6, L + 4]} />
        <Mat c="#1d2340" />
      </mesh>
      {/* tiras de luz */}
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 2.37, 0]}>
          <boxGeometry args={[0.12, 0.03, L]} />
          <meshStandardMaterial color="#dfe8ff" emissive={red > 0.5 ? "#ff2a2a" : "#bcd0ff"} emissiveIntensity={1.6 * k} />
        </mesh>
      ))}
      {/* paredes con ventanas */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.3, 0.55, 0]}>
            <boxGeometry args={[0.06, 1.1, L + 4]} />
            <Mat c="#2a3150" />
          </mesh>
          <mesh position={[s * 1.3, 2.15, 0]}>
            <boxGeometry args={[0.06, 0.5, L + 4]} />
            <Mat c="#2a3150" />
          </mesh>
          {ROWS.map((z) => (
            <mesh key={z} position={[s * 1.3, 1.5, z - 0.5]}>
              <boxGeometry args={[0.08, 0.8, 0.12]} />
              <Mat c="#3a4266" />
            </mesh>
          ))}
          <CityStrip side={s as 1 | -1} />
        </group>
      ))}
      {/* puerta trasera (lado derecho) */}
      <group position={[1.3, 0, 4.4]}>
        <mesh position={[0, 1.15, -0.45 - doorOpen * 0.5]}>
          <boxGeometry args={[0.07, 2.2, 0.45]} />
          <Mat c="#4a5270" />
        </mesh>
        <mesh position={[0, 1.15, 0.45 + doorOpen * 0.5]}>
          <boxGeometry args={[0.07, 2.2, 0.45]} />
          <Mat c="#4a5270" />
        </mesh>
        <mesh position={[0.02, 2.28, 0]}>
          <boxGeometry args={[0.08, 0.08, 1.2]} />
          <meshStandardMaterial color="#ff4040" emissive="#ff2020" emissiveIntensity={doorOpen > 0.1 ? 2 : 0.3} />
        </mesh>
      </group>
      {/* frente oscuro y parabrisas */}
      <mesh position={[0, 1.2, -8.2]}>
        <boxGeometry args={[2.6, 2.4, 0.1]} />
        <Mat c="#0d1226" e="#1a2a6a" ei={0.25} />
      </mesh>
      <mesh position={[0, 1.2, 8.2]}>
        <boxGeometry args={[2.6, 2.4, 0.1]} />
        <Mat c="#141a30" />
      </mesh>
      {/* tubos */}
      {ROWS.filter((_, i) => i % 2 === 0).map((z) =>
        [-0.33, 0.33].map((x) => (
          <mesh key={`${z}${x}`} position={[x, 1.2, z + 0.4]}>
            <cylinderGeometry args={[0.018, 0.018, 2.4, 8]} />
            <Mat c="#aab3c8" r={0.25} />
          </mesh>
        )),
      )}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 2.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, L, 8]} />
          <Mat c="#aab3c8" r={0.25} />
        </mesh>
      ))}
      {/* asientos */}
      {ROWS.map((z) => SEAT_X.map((x) => <Seat key={`${x}${z}`} x={x} z={z} />))}
    </group>
  );
};

/** Bocina/altavoz del techo. */
export const Speaker: React.FC<{ pos: V3; glow: number }> = ({ pos, glow }) => (
  <group position={pos}>
    <mesh>
      <cylinderGeometry args={[0.22, 0.22, 0.06, 24]} />
      <Mat c="#2b3045" r={0.5} />
    </mesh>
    {[-0.12, -0.06, 0, 0.06, 0.12].map((x) => (
      <mesh key={x} position={[x, -0.035, 0]}>
        <boxGeometry args={[0.025, 0.01, 0.34 - Math.abs(x) * 1.4]} />
        <Mat c="#0b0d16" />
      </mesh>
    ))}
    <mesh position={[0.17, -0.03, 0.12]}>
      <sphereGeometry args={[0.02, 8, 6]} />
      <meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={glow * 3} />
    </mesh>
    <pointLight position={[0, -0.2, 0]} intensity={glow * 1.5} distance={1.5} color="#ff3030" />
  </group>
);

/* ---------- Exterior ---------- */

export const NightRoad: React.FC<{ speed?: number }> = ({ speed = 0.5 }) => {
  const f = useCurrentFrame();
  const tex = useBuildingTexture();
  return (
    <group>
      <color attach="background" args={["#050818"]} />
      <fog attach="fog" args={["#070b22", 12, 60]} />
      <hemisphereLight args={["#4a63ff", "#05060c", 0.8]} />
      <ambientLight intensity={0.25} color="#3040a0" />
      <directionalLight position={[-8, 12, -6]} intensity={1.2} color="#8fa8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[14, 200]} />
        <Mat c="#15182a" r={0.95} />
      </mesh>
      {new Array(30).fill(0).map((_, i) => {
        const z = ((i * 6 + f * speed) % 180) - 90;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
            <planeGeometry args={[0.15, 2.5]} />
            <meshStandardMaterial color="#e8d68a" emissive="#8a7a30" emissiveIntensity={0.6} />
          </mesh>
        );
      })}
      {[-1, 1].map((s) =>
        new Array(16).fill(0).map((_, i) => {
          const h = 10 + random(`eh${i}${s}`) * 26;
          const w = 5 + random(`ew${i}${s}`) * 5;
          const z = ((i * 11 + f * speed) % 176) - 88;
          return (
            <mesh key={`${s}${i}`} position={[s * (12 + random(`ex${i}${s}`) * 6), h / 2, z]}>
              <boxGeometry args={[w, h, 8]} />
              <meshStandardMaterial color="#0b1020" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.9} map={tex} />
            </mesh>
          );
        }),
      )}
      {/* farolas */}
      {new Array(10).fill(0).map((_, i) => {
        const z = ((i * 18 + f * speed) % 180) - 90;
        return (
          <group key={i} position={[-6, 0, z]}>
            <mesh position={[0, 2.5, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 5, 8]} />
              <Mat c="#2a2f40" />
            </mesh>
            <mesh position={[0.5, 5, 0]}>
              <boxGeometry args={[1.1, 0.12, 0.3]} />
              <meshStandardMaterial color="#ffd27a" emissive="#ffb34a" emissiveIntensity={2} />
            </mesh>
            <pointLight position={[0.8, 4.7, 0]} intensity={8} distance={10} color="#ffb04a" />
          </group>
        );
      })}
    </group>
  );
};

/** Camión visto por fuera (largo en el eje Z). */
export const BusExterior: React.FC<{ pos?: V3 }> = ({ pos = [0, 0, 0] }) => {
  const f = useCurrentFrame();
  const bounce = Math.sin(f / 3) * 0.015;
  return (
    <group position={[pos[0], pos[1] + bounce, pos[2]]}>
      <mesh position={[0, 1.75, 0]}>
        <boxGeometry args={[2.6, 2.9, 12]} />
        <Mat c="#1e4a6e" r={0.5} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[2.64, 0.4, 12.04]} />
        <Mat c="#d8d2c0" r={0.5} />
      </mesh>
      {/* ventanas iluminadas */}
      {[-1, 1].map((s) =>
        new Array(8).fill(0).map((_, i) => (
          <mesh key={`${s}${i}`} position={[s * 1.31, 2.05, -4.9 + i * 1.4]}>
            <boxGeometry args={[0.02, 1.0, 1.2]} />
            <meshStandardMaterial color="#cfe0ff" emissive="#9fb8ff" emissiveIntensity={1.4 + (i === 5 ? Math.sin(f / 2) * 0.6 : 0)} />
          </mesh>
        )),
      )}
      {/* parabrisas y luces */}
      <mesh position={[0, 2.1, -6.01]}>
        <boxGeometry args={[2.3, 1.3, 0.02]} />
        <meshStandardMaterial color="#20305a" emissive="#304a9a" emissiveIntensity={0.5} />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.85, -6.02]}>
          <boxGeometry args={[0.35, 0.18, 0.02]} />
          <meshStandardMaterial color="#fff6d8" emissive="#fff0c0" emissiveIntensity={3} />
        </mesh>
      ))}
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.85, 6.02]}>
          <boxGeometry args={[0.3, 0.16, 0.02]} />
          <meshStandardMaterial color="#ff3030" emissive="#ff2020" emissiveIntensity={2.5} />
        </mesh>
      ))}
      <mesh position={[0, 3.05, -6.02]}>
        <boxGeometry args={[1.6, 0.3, 0.02]} />
        <meshStandardMaterial color="#ffb020" emissive="#ff9a10" emissiveIntensity={2} />
      </mesh>
      <pointLight position={[0, 1, -8]} intensity={20} distance={14} color="#fff0c0" />
      {/* ruedas */}
      {[-1, 1].map((s) =>
        [-4, 4].map((z) => (
          <mesh key={`${s}${z}`} position={[s * 1.3, 0.48, z]} rotation={[f * 0.4, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.48, 0.48, 0.3, 18]} />
            <Mat c="#0b0b10" />
          </mesh>
        )),
      )}
    </group>
  );
};
