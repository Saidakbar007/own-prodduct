import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import { Color, Group } from "three";
import "./shaders/planetMaterial";

export interface PlanetDatum {
  id: string;
  name: string;
  color: string;
  level: number | null; // 1..10, null -> ещё не выбрана
  live: boolean;
  orbitRadius: number;
  orbitTilt: number; // рад
  orbitSpeed: number; // рад/сек
  orbitPhase: number;
}

interface Props {
  planet: PlanetDatum;
  selected: boolean;
  showLabel: boolean;
  onSelect: (id: string, worldPosition: [number, number, number]) => void;
}

export function Planet({ planet, selected, showLabel, onSelect }: Props) {
  const groupRef = useRef<Group>(null);
  const level = planet.level ?? 1;
  const size = 0.14 + (level / 10) * 0.22;
  const brightness = level / 10;

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const angle = planet.orbitPhase + state.clock.elapsedTime * planet.orbitSpeed;
    const x = Math.cos(angle) * planet.orbitRadius;
    const z = Math.sin(angle) * planet.orbitRadius;
    const y = Math.sin(planet.orbitTilt) * z * 0.5;
    g.position.set(x, y, Math.cos(planet.orbitTilt) * z);
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const g = groupRef.current;
    if (!g) return;
    const p = g.position;
    onSelect(planet.id, [p.x, p.y, p.z]);
  };

  return (
    <group ref={groupRef}>
      <mesh onClick={handleClick}>
        <sphereGeometry args={[size, 32, 32]} />
        <planetMaterial uColor={new Color(planet.color)} uBrightness={brightness} uMuted={planet.live ? 0 : 1} />
      </mesh>
      {(showLabel || selected) && (
        <Billboard position={[0, size + 0.16, 0]}>
          <Text fontSize={0.1} color="#eaf3ff" anchorX="center" anchorY="middle" outlineWidth={0.004} outlineColor="#0b1220">
            {planet.name}
            {planet.level ? ` · ${planet.level}` : ""}
          </Text>
        </Billboard>
      )}
    </group>
  );
}
