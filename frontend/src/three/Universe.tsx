import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Lightformer, Environment } from "@react-three/drei";
import { Core } from "./Core";
import { Orbits } from "./Orbits";
import { Planet, type PlanetDatum } from "./Planet";
import { StarDust } from "./StarDust";
import { CameraRig, type CameraRigHandle, IDLE_DISTANCE } from "./CameraRig";
import { downgrade, FpsMonitor, QUALITY_PRESETS, type Quality } from "./quality";
import type { WheelSphere } from "../api/profile";

interface Props {
  spheres: WheelSphere[];
  energy: number;
  stress: number;
  onOpenSphere: (id: string) => void;
}

const ORBIT_RINGS = [
  { radius: 2.1, tilt: 0.1, speed: 0.045 },
  { radius: 2.9, tilt: -0.28, speed: 0.03 },
  { radius: 3.7, tilt: 0.4, speed: 0.022 },
];

function buildPlanets(spheres: WheelSphere[]): PlanetDatum[] {
  return spheres.map((s, i) => {
    const ring = ORBIT_RINGS[i % ORBIT_RINGS.length];
    return {
      id: s.id,
      name: s.name,
      color: s.color,
      level: s.level,
      live: s.live,
      orbitRadius: ring.radius,
      orbitTilt: ring.tilt,
      orbitSpeed: ring.speed,
      orbitPhase: (i / spheres.length) * Math.PI * 2,
    };
  });
}

// Единственный <Canvas> во всём приложении. Монтируется только внутри
// UniverseScreen, пока он открыт — размонтируется целиком при переходе
// назад, WebGL-контекст не копится в фоне.
export function Universe({ spheres, energy, stress, onOpenSphere }: Props) {
  const [quality, setQuality] = useState<Quality>("high");
  const preset = QUALITY_PRESETS[quality];
  const planets = useMemo(() => buildPlanets(spheres), [spheres]);
  const flightRef = useRef<CameraRigHandle | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [flying, setFlying] = useState(false);

  const handleSelect = (id: string, worldPosition: [number, number, number]) => {
    if (flying) {
      flightRef.current?.finishNow();
      return;
    }
    setSelected(id);
    setFlying(true);
    flightRef.current?.flyTo(worldPosition, () => {
      setFlying(false);
      onOpenSphere(id);
    });
  };

  return (
    <Canvas
      dpr={preset.dpr}
      camera={{ position: [0, 1.6, IDLE_DISTANCE], fov: 50 }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#060912"]} />
      <FpsWatcher quality={quality} onDowngrade={() => setQuality((q) => downgrade(q))} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 4]} intensity={1.1} />
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={1.5} position={[0, 4, -4]} scale={[8, 4, 1]} color="#8ec5ff" />
      </Environment>
      <StarDust count={preset.starCount} />
      <Orbits radii={planets.map((p) => p.orbitRadius)} tilts={planets.map((p) => p.orbitTilt)} segments={preset.orbitSegments} />
      <Core energy={energy} stress={stress} />
      {planets.map((planet) => (
        <Planet
          key={planet.id}
          planet={planet}
          selected={selected === planet.id}
          showLabel={planet.orbitRadius <= ORBIT_RINGS[0].radius + 0.2}
          onSelect={handleSelect}
        />
      ))}
      <CameraRig flightRef={flightRef} flying={flying} />
    </Canvas>
  );
}

function FpsWatcher({ quality, onDowngrade }: { quality: Quality; onDowngrade: () => void }) {
  const monitor = useRef(new FpsMonitor());
  useFrame(() => {
    if (quality === "low") return;
    if (monitor.current.tick()) onDowngrade();
  });
  return null;
}
