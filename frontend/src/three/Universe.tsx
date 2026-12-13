import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

const NEAR_COUNT = 2; // сколько подписей показываем, кроме выбранной планеты
const CANDIDATE_POOL = 5; // из скольких ближайших выбираем (с учётом коллизий на экране)
const COLLISION_NDC = 0.14; // порог "налезают" в нормализованных координатах экрана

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
  const screensRef = useRef<Array<[number, number]>>(spheres.map(() => [0, 0]));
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
      <LabelRanker
        distancesRef={distancesRef}
        screensRef={screensRef}
        count={NEAR_COUNT}
        ids={spheres.map((s) => s.id)}
        selectedIndex={selected ? spheres.findIndex((s) => s.id === selected) : -1}
        onChange={setNearIds}
      />
      <ambientLight intensity={0.3} />
      <directionalLight position={[300, 400, 300]} intensity={0.8} />
      <StarDust count={preset.starCount} />
      <Core energy={energy} stress={stress} accent={theme.accent} accent2={theme.accent2} core={theme.core} />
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
            screensRef={screensRef}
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
// universe §Поведение), и если две подписи налезают друг на друга на
// экране — показываем только ближнюю (владелец: "Ценности и дух" и
// "Характер" пересекались). Ранжирование не каждый кадр — раз в ~20
// кадров достаточно и дешевле, чем считать это в рендере.
function LabelRanker({
  distancesRef,
  screensRef,
  count,
  ids,
  selectedIndex,
  onChange,
}: {
  distancesRef: React.MutableRefObject<number[]>;
  screensRef: React.MutableRefObject<Array<[number, number]>>;
  count: number;
  ids: string[];
  selectedIndex: number;
  onChange: (ids: Set<string>) => void;
}) {
  const frame = useRef(0);
  const lastKey = useRef("");
  const { size } = useThree();
  const aspect = size.height > 0 ? size.width / size.height : 1;

  useFrame(() => {
    frame.current += 1;
    if (frame.current % 20 !== 0) return;

    const taken: Array<[number, number]> = [];
    if (selectedIndex >= 0) taken.push(screensRef.current[selectedIndex]);

    const candidates = ids
      .map((id, i) => ({ id, i, d: distancesRef.current[i] ?? Infinity }))
      .filter((c) => c.i !== selectedIndex)
      .sort((a, b) => a.d - b.d)
      .slice(0, CANDIDATE_POOL);

    const chosen: string[] = [];
    for (const c of candidates) {
      if (chosen.length >= count) break;
      const [x, y] = screensRef.current[c.i];
      const collides = taken.some(([tx, ty]) => {
        const dx = (x - tx) * aspect;
        const dy = y - ty;
        return Math.sqrt(dx * dx + dy * dy) < COLLISION_NDC;
      });
      if (collides) continue;
      chosen.push(c.id);
      taken.push([x, y]);
    }

    const key = chosen.slice().sort().join(",");
    if (key !== lastKey.current) {
      lastKey.current = key;
      onChange(new Set(chosen));
    }
  });
  return null;
}
