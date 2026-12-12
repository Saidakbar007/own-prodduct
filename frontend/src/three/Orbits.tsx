import { useMemo } from "react";
import { Line } from "@react-three/drei";

interface Props {
  radii: number[];
  tilts: number[];
  segments: number;
}

// Тонкие орбитальные линии — микро-деталь из craft.md, не самостоятельный
// игровой элемент. Каждое кольцо лежит в своей плоскости (разный наклон).
export function Orbits({ radii, tilts, segments }: Props) {
  const rings = useMemo(() => {
    return radii.map((radius, i) => {
      const tilt = tilts[i % tilts.length];
      const points: [number, number, number][] = [];
      for (let s = 0; s <= segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        const x = Math.cos(a) * radius;
        const z = Math.sin(a) * radius;
        const y = Math.sin(tilt) * z * 0.5;
        points.push([x, y, Math.cos(tilt) * z]);
      }
      return points;
    });
  }, [radii, tilts, segments]);

  return (
    <>
      {rings.map((points, i) => (
        <Line key={i} points={points} color="#24324a" lineWidth={1} transparent opacity={0.5} />
      ))}
    </>
  );
}
