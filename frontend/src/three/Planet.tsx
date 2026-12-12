import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { AdditiveBlending, Color, Group, Mesh, Sprite, Vector3 } from "three";
import "./shaders/planetMaterial";
import { glowTexture } from "./glowTexture";
import { LabelSprite } from "./LabelSprite";

export interface PlanetDatum {
  id: string;
  name: string;
  color: string;
  level: number | null; // 1..10, null -> уровень ещё не выбран
  live: boolean;
}

interface Props {
  index: number; // 0..10, позиция в SPHERE_META — определяет орбиту 1:1 из blender.html
  planet: PlanetDatum;
  selected: boolean;
  showLabel: boolean;
  distancesRef: React.MutableRefObject<number[]>;
  screensRef: React.MutableRefObject<Array<[number, number]>>; // NDC x,y для проверки коллизий подписей
  onSelect: (id: string, getWorldPosition: () => [number, number, number]) => void;
}

// Орбита и скорость — 1:1 из docs/mockups/blender.html (строки ~680-684):
// r = 250 + i*24, плоскость орбиты своя у каждой планеты (rotation.x по
// (i%4), rotation.z по i), старт i*0.9, скорость 0.14+(i%5)*0.03.
export function Planet({ index, planet, selected, showLabel, distancesRef, screensRef, onSelect }: Props) {
  const i = index;
  const radius = 250 + i * 24;
  const tiltX = ((i % 4) - 1.5) * 0.34;
  const tiltZ = i * 0.55;
  const speed = 0.14 + (i % 5) * 0.03;
  const initialAngle = i * 0.9;

  const pvRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const labelRef = useRef<Sprite>(null);

  const level = planet.level ?? 1;
  const size = 9 + level * 1.4;
  const color = useMemo(() => new Color(planet.color), [planet.color]);
  const glow = useMemo(() => glowTexture(planet.color), [planet.color]);
  const glowSize = planet.live ? 120 : 70;

  const ringPoints = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    for (let k = 0; k <= 128; k++) {
      const a = (k / 128) * Math.PI * 2;
      pts.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);
    }
    return pts;
  }, [radius]);

  const { camera } = useThree();
  const worldPos = useMemo(() => new Vector3(), []);
  const outward = useMemo(() => new Vector3(), []);

  useFrame((_, delta) => {
    if (pvRef.current) pvRef.current.rotation.y += speed * delta;
    if (!meshRef.current) return;

    meshRef.current.getWorldPosition(worldPos);
    distancesRef.current[index] = camera.position.distanceTo(worldPos);
    const projected = worldPos.clone().project(camera);
    screensRef.current[index] = [projected.x, projected.y];

    // Подпись ставится в МИРОВЫХ координатах, не в локальных — радиально
    // наружу от ядра (оно всегда в (0,0,0)) и чуть вверх. Локальный офсет
    // кувыркался вместе с орбитой и иногда указывал прямо на ядро/соседнюю
    // планету (жалоба владельца на "Образ жизни" поверх ядра).
    if (labelRef.current) {
      outward.copy(worldPos).normalize();
      labelRef.current.position
        .copy(worldPos)
        .addScaledVector(outward, size * 2.4)
        .add(new Vector3(0, size * 1.8, 0));
      labelRef.current.visible = showLabel || selected;
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(planet.id, () => {
      const v = new Vector3();
      meshRef.current?.getWorldPosition(v);
      return [v.x, v.y, v.z];
    });
  };

  return (
    <>
      <group rotation={[tiltX, 0, tiltZ]}>
        <Line
          points={ringPoints}
          color={planet.color}
          lineWidth={1}
          transparent
          opacity={planet.live ? 0.28 : 0.16}
          depthTest
          depthWrite={false}
        />
        <group ref={pvRef} rotation={[0, initialAngle, 0]}>
          <mesh ref={meshRef} position={[radius, 0, 0]} onClick={handleClick}>
            <sphereGeometry args={[size, 24, 18]} />
            <planetMaterial uColor={color} uMuted={planet.live ? 0 : 1} transparent />
            <sprite scale={[glowSize, glowSize, 1]} position={[0, 0, 0]}>
              <spriteMaterial map={glow} transparent depthWrite={false} blending={AdditiveBlending} opacity={planet.live ? 0.55 : 0.3} />
            </sprite>
          </mesh>
        </group>
      </group>
      <LabelSprite
        ref={labelRef}
        text={planet.name + (planet.level ? ` · ${planet.level}` : "")}
        scale={size / 14}
      />
    </>
  );
}
