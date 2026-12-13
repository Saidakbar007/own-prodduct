import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, Group, Mesh, ShaderMaterial } from "three";
import "./shaders/coreMaterial";
import { glowTexture } from "./glowTexture";
import { vividColor } from "./themeColors";

interface Props {
  energy: number; // 0..1, нет чек-ина -> 0.5 (спокойное дыхание)
  stress: number; // 0..1
  accent: string;
  accent2: string;
  core: string; // --core-color текущей темы, см. themeColors.ts
}

interface CoreUniforms {
  uTime: number;
  uEnergy: number;
  uStress: number;
}

// Геометрия и пропорции — 1:1 из docs/mockups/blender.html (ядро радиуса
// 44, каркасная оболочка 78/detail 1, три кольца-тора 100/118/136, два
// спрайта-ореола 520/360). Ядро — ВСЕГДА единственное тёплое пятно в
// холодной сцене (владелец явно против покраски его в акцент темы) —
// цвет берётся из токена темы `--core-color` (не хардкод), чтобы его
// можно было подобрать под конкретную тему (см. DECISIONS.md "Киберпанк
// по умолчанию" — сравнение янтаря и жёлтого для фиолетового фона);
// оболочка/кольца/дальний ореол — холодные цвета темы. Материал ядра —
// свой живой шейдер (fresnel + турбулентность + пульс от энергии) поверх
// цвета темы, не плоский MeshBasic мокапа.
export function Core({ energy, stress, accent, accent2, core }: Props) {
  const meshRef = useRef<Mesh>(null);
  const matRef = useRef<(ShaderMaterial & CoreUniforms) | null>(null);
  const groupRef = useRef<Group>(null);

  const amber = useMemo(() => new Color(core), [core]);
  const cool = useMemo(() => vividColor(accent2), [accent2]); // оболочка + дальний ореол
  const coolRing = useMemo(() => vividColor(accent), [accent]); // средний тор
  const glowAmber = useMemo(() => glowTexture(core), [core]);
  const glowCool = useMemo(() => glowTexture(accent2), [accent2]);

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
      {/* Ореолы — ПОЗАДИ ядра и теперь приглушены: раньше забивали ядро и
          кольца добела (янтарь + холодный цвет в addictive-смешении дают
          белый). Небольшая непрозрачность, без наложения на сам шар
          (depthTest оставлен включённым — глубже ядра не просвечивает). */}
      <sprite scale={[520, 520, 1]} renderOrder={-2}>
        <spriteMaterial map={glowAmber} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.32} />
      </sprite>
      <sprite scale={[360, 360, 1]} renderOrder={-1}>
        <spriteMaterial map={glowCool} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.22} />
      </sprite>

      <mesh ref={meshRef}>
        <icosahedronGeometry args={[44, 8]} />
        <coreMaterial ref={matRef} uColor={amber} />
      </mesh>

      <mesh>
        <icosahedronGeometry args={[78, 1]} />
        <meshBasicMaterial color={cool} wireframe transparent opacity={0.55} />
      </mesh>

      {/* Наклоны подобраны под нашу (не мокаповскую) камеру: у мокапа было
          ~90° у среднего тора, с нашей высокой наклонённой камерой это
          кольцо смотрело почти ребром и читалось как толстая диагональная
          полоса через ядро. Разведено так, чтобы все три давали разные,
          не вырожденные эллипсы. */}
      <group ref={groupRef}>
        <mesh rotation={[0.35, 0, 0]}>
          <torusGeometry args={[100, 1.6, 8, 96]} />
          <meshBasicMaterial color={amber} />
        </mesh>
        <mesh rotation={[1.0, 0.4, 0]}>
          <torusGeometry args={[118, 1.6, 8, 96]} />
          <meshBasicMaterial color={coolRing} />
        </mesh>
        <mesh rotation={[-0.45, 1.3, 0]}>
          <torusGeometry args={[136, 1.6, 8, 96]} />
          <meshBasicMaterial color={amber} />
        </mesh>
      </group>
    </group>
  );
}
