import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Core } from "./Core";
import { Planet, type PlanetDatum } from "./Planet";
import { StarDust } from "./StarDust";
import { CameraRig, type CameraRigHandle } from "./CameraRig";
import { IDLE_DISTANCE_X, IDLE_DISTANCE_Y } from "./camera";
import { downgrade, FpsMonitor, QUALITY_PRESETS, type Quality } from "./quality";
import type { WheelSphere } from "../api/profile";
import { readThemeColors } from "./themeColors";

interface Props {
  spheres: WheelSphere[];
  energy: number;
  stress: number;
  onOpenSphere: (id: string) => void;
}

const NEAR_COUNT = 2; // сколько ближайших к камере планет подписываем, кроме выбранной

// Единственный <Canvas> во всём приложении. Монтируется только внутри
// UniverseScreen, пока он открыт — размонтируется целиком при переходе
// назад, WebGL-контекст не копится в фоне.
export function Universe({ spheres, energy, stress, onOpenSphere }: Props) {
  const [quality, setQuality] = useState<Quality>("high");
  const preset = QUALITY_PRESETS[quality];
  const flightRef = useRef<CameraRigHandle | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [flying, setFlying] = useState(false);
  const theme = useMemo(() => readThemeColors(), []);

  const distancesRef = useRef<number[]>(Array.from({ length: spheres.length }, () => Infinity));
  const [nearIds, setNearIds] = useState<Set<string>>(new Set());

  const handleSelect = (id: string, getWorldPosition: () => [number, number, number]) => {
    if (flying) {
      flightRef.current?.finishNow();
      return;
    }
    setSelected(id);
    setFlying(true);
    flightRef.current?.flyTo(getWorldPosition(), () => {
      setFlying(false);
      onOpenSphere(id);
    });
  };

  return (
    <Canvas
      dpr={preset.dpr}
      camera={{ position: [0, IDLE_DISTANCE_Y, IDLE_DISTANCE_X], fov: 38, near: 10, far: 6000 }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#060912"]} />
      <fog attach="fog" args={["#060912", 900, 2800]} />
      <FpsWatcher quality={quality} onDowngrade={() => setQuality((q) => downgrade(q))} />
      <LabelRanker distancesRef={distancesRef} count={NEAR_COUNT} ids={spheres.map((s) => s.id)} onChange={setNearIds} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[300, 400, 300]} intensity={0.8} />
      <StarDust count={preset.starCount} />
      <Core energy={energy} stress={stress} accent={theme.accent} accent2={theme.accent2} />
      {spheres.map((s, i) => {
        const planet: PlanetDatum = { id: s.id, name: s.name, color: s.color, level: s.level, live: s.live };
        return (
          <Planet
            key={s.id}
            index={i}
            planet={planet}
            selected={selected === s.id}
            showLabel={nearIds.has(s.id)}
            distancesRef={distancesRef}
            onSelect={handleSelect}
          />
        );
      })}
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

// Подписи только у ближайших к камере планет + у выбранной (newlife-
// universe §Поведение) — ранжирование дистанций пересчитывается не
// каждый кадр, раз в ~20 кадров достаточно и дешевле.
function LabelRanker({
  distancesRef,
  count,
  ids,
  onChange,
}: {
  distancesRef: React.MutableRefObject<number[]>;
  count: number;
  ids: string[];
  onChange: (ids: Set<string>) => void;
}) {
  const frame = useRef(0);
  const lastKey = useRef("");
  useFrame(() => {
    frame.current += 1;
    if (frame.current % 20 !== 0) return;
    const order = ids
      .map((id, i) => ({ id, d: distancesRef.current[i] ?? Infinity }))
      .sort((a, b) => a.d - b.d)
      .slice(0, count)
      .map((x) => x.id)
      .sort();
    const key = order.join(",");
    if (key !== lastKey.current) {
      lastKey.current = key;
      onChange(new Set(order));
    }
  });
  return null;
}
