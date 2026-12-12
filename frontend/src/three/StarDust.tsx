import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { BufferGeometry, Points as ThreePoints } from "three";
import { mulberry32 } from "./webgl";

interface Props {
  count: number;
}

function shellPositions(count: number, rMin: number, rMax: number, seed: number) {
  const rand = mulberry32(seed);
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = rMin + rand() * (rMax - rMin);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = radius * Math.cos(phi);
  }
  return arr;
}

// Звёздная пыль в два слоя (параллакс глубины, craft.md): ближний слой
// крупнее и вращается быстрее, дальний — мельче и медленнее, фон за ним
// тонет в тумане (fog в Universe.tsx). Буферы строятся один раз на
// сидированном ГПСЧ, не Math.random() в рендере.
export function StarDust({ count }: Props) {
  const near = useRef<ThreePoints<BufferGeometry> | null>(null);
  const far = useRef<ThreePoints<BufferGeometry> | null>(null);

  const nearPositions = useMemo(() => shellPositions(Math.round(count * 0.4), 550, 950, 20261212), [count]);
  const farPositions = useMemo(() => shellPositions(count, 1100, 2200, 20261213), [count]);

  useFrame((_, delta) => {
    if (near.current) near.current.rotation.y += delta * 0.03;
    if (far.current) far.current.rotation.y += delta * 0.008;
  });

  return (
    <>
      <Points ref={far} positions={farPositions} stride={3} frustumCulled={false}>
        <PointMaterial transparent size={3} sizeAttenuation depthWrite={false} color="#4a5a7a" opacity={0.4} />
      </Points>
      <Points ref={near} positions={nearPositions} stride={3} frustumCulled={false}>
        <PointMaterial transparent size={4.5} sizeAttenuation depthWrite={false} color="#bfd8ff" opacity={0.6} />
      </Points>
    </>
  );
}
