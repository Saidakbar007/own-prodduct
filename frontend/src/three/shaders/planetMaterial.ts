import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Планета — чистый самосветящийся цвет сферы (как MeshBasicMaterial в
// blender.html), БЕЗ градиента свет/тень: тот градиент не из макета и
// на практике выглядел грязно. Fresnel только добавляет лёгкое свечение
// по краю, никогда не затемняет. "Скоро" — темнее и прозрачнее.
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uMuted; // 0 обычная, 1 приглушённая ("скоро")
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), vViewDir), 0.0), 2.0);
    vec3 base = mix(uColor, uColor * 0.55, uMuted);
    vec3 color = base + base * fresnel * (uMuted > 0.5 ? 0.25 : 0.55);
    float alpha = mix(1.0, 0.45, uMuted);
    gl_FragColor = vec4(color, alpha);
  }
`;

export const PlanetMaterial = shaderMaterial(
  { uColor: new Color("#8ec5ff"), uMuted: 0 },
  vertexShader,
  fragmentShader,
);

extend({ PlanetMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    planetMaterial: Record<string, unknown>;
  }
}
