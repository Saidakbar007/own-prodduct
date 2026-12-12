import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { BufferGeometry, Points as ThreePoints } from "three";
import { mulberry32 } from "./webgl";

interface Props {
  count: number;
}

// Звёздная пыль: буфер строится один раз на сидированном ГПСЧ, не
// Math.random() в рендере (craft.md). Лёгкий параллакс — медленное
// самостоятельное вращение, отдельное от камеры.
export function StarDust({ count }: Props) {
  const ref = useRef<ThreePoints<BufferGeometry> | null>(null);

  const positions = useMemo(() => {
    const rand = mulberry32(20261212);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 18 + rand() * 22;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = radius * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.015;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent size={0.045} sizeAttenuation depthWrite={false} color="#bfd8ff" opacity={0.55} />
    </Points>
  );
}
