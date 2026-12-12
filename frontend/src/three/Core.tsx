import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, Group, Mesh, ShaderMaterial } from "three";
import "./shaders/coreMaterial";
import { glowTexture } from "./glowTexture";

interface Props {
  energy: number; // 0..1, нет чек-ина -> 0.5 (спокойное дыхание)
  stress: number; // 0..1
  accent: string;
  accent2: string;
}

interface CoreUniforms {
  uTime: number;
  uEnergy: number;
  uStress: number;
}

// Геометрия и пропорции — 1:1 из docs/mockups/blender.html (ядро радиуса
// 44, каркасная оболочка 78/detail 1, три кольца-тора 100/118/136, два
// спрайта-ореола 520/360). Цвета — акцент/второй акцент текущей темы
// вместо янтаря/бирюзы макета. Материал ядра — свой живой шейдер
// (fresnel + турбулентность + пульс от энергии), не плоский MeshBasic
// мокапа — мокап там просто разметка редактора.
export function Core({ energy, stress, accent, accent2 }: Props) {
  const meshRef = useRef<Mesh>(null);
  const matRef = useRef<(ShaderMaterial & CoreUniforms) | null>(null);
  const groupRef = useRef<Group>(null);

  const colorA = useMemo(() => new Color(accent), [accent]);
  const colorB = useMemo(() => new Color(accent2), [accent2]);
  const glowA = useMemo(() => glowTexture(accent), [accent]);
  const glowB = useMemo(() => glowTexture(accent2), [accent2]);

  useFrame((state) => {
    const mat = matRef.current;
    if (mat) {
      mat.uTime = state.clock.elapsedTime;
      mat.uEnergy = energy;
      mat.uStress = stress;
    }
    if (meshRef.current) {
      const breathe = 1 + Math.sin(state.clock.elapsedTime * (0.6 + energy * 0.6)) * 0.03;
      meshRef.current.scale.setScalar(breathe);
    }
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0015 + energy * 0.0015;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[44, 8]} />
        <coreMaterial ref={matRef} uColor={colorA} uColor2={colorB} />
      </mesh>

      <mesh>
        <icosahedronGeometry args={[78, 1]} />
        <meshBasicMaterial color={colorB} wireframe transparent opacity={0.55} />
      </mesh>

      <group ref={groupRef}>
        <mesh rotation={[Math.PI * 0.15, 0, 0]}>
          <torusGeometry args={[100, 1.6, 8, 96]} />
          <meshBasicMaterial color={colorA} transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[Math.PI * 0.5, 0.4, 0]}>
          <torusGeometry args={[118, 1.6, 8, 96]} />
          <meshBasicMaterial color={colorB} transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[Math.PI * 0.31, 1.3, 0]}>
          <torusGeometry args={[136, 1.6, 8, 96]} />
          <meshBasicMaterial color={colorA} transparent opacity={0.8} />
        </mesh>
      </group>

      <sprite scale={[520, 520, 1]}>
        <spriteMaterial map={glowA} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.7} />
      </sprite>
      <sprite scale={[360, 360, 1]}>
        <spriteMaterial map={glowB} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.8} />
      </sprite>
    </group>
  );
}
