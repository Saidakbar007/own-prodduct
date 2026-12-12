import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Mesh, ShaderMaterial } from "three";
import "./shaders/coreMaterial";

interface Props {
  energy: number; // 0..1, нет чек-ина -> 0.5 (спокойное дыхание)
  stress: number; // 0..1
  color?: string;
}

interface CoreUniforms {
  uTime: number;
  uEnergy: number;
  uStress: number;
}

export function Core({ energy, stress, color = "#8ec5ff" }: Props) {
  const meshRef = useRef<Mesh>(null);
  const matRef = useRef<(ShaderMaterial & CoreUniforms) | null>(null);

  useFrame((state) => {
    const mat = matRef.current;
    if (mat) {
      mat.uTime = state.clock.elapsedTime;
      mat.uEnergy = energy;
      mat.uStress = stress;
    }
    if (meshRef.current) {
      const breathe = 1 + Math.sin(state.clock.elapsedTime * (0.6 + energy * 0.6)) * 0.02;
      meshRef.current.scale.setScalar(breathe);
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.1, 24]} />
      <coreMaterial ref={matRef} uColor={new Color(color)} />
    </mesh>
  );
}
