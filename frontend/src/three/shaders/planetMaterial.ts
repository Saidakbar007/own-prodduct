import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Планета-сфера: мягкое матовое свечение, один ключевой параметр —
// uBrightness (из уровня сферы 1-10), не неон (newlife-universe/craft.md
// "Свет: не неон").
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uBrightness; // 0..1
  uniform float uMuted; // 0 обычная, 1 приглушённая ("скоро")
  varying vec3 vNormal;

  void main() {
    float rim = pow(1.0 - abs(vNormal.z), 1.4);
    vec3 base = mix(uColor, uColor * 0.45, uMuted);
    float lightness = mix(0.5, 1.0, uBrightness);
    vec3 color = base * lightness + base * rim * 0.35;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const PlanetMaterial = shaderMaterial(
  { uColor: new Color("#8ec5ff"), uBrightness: 0.5, uMuted: 0 },
  vertexShader,
  fragmentShader,
);

extend({ PlanetMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    planetMaterial: Record<string, unknown>;
  }
}
