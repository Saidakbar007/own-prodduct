import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Живое ядро (newlife-universe §Живое ядро): энергия чек-ина = яркость и
// скорость пульса, стресс = турбулентность поверхности. Процедурный шум
// (не текстура), разница между 25% и 90% стресса видна сразу по амплитуде.
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uStress;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying float vNoise;

  // Простой 3D-шум (не библиотечный, достаточно для мягкой турбулентности).
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), f.x);
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float speed = 0.3 + uEnergy * 0.5;
    float amplitude = 0.02 + uStress * 0.09;
    float n = noise(position * 2.2 + uTime * speed);
    vNoise = n;
    vec3 displaced = position + normal * n * amplitude;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying float vNoise;

  void main() {
    float rim = pow(1.0 - abs(vNormal.z), 1.6);
    float glow = 0.55 + uEnergy * 0.45;
    vec3 color = uColor * (0.6 + vNoise * 0.5) * glow;
    color += uColor * rim * 0.5;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const CoreMaterial = shaderMaterial(
  { uTime: 0, uStress: 0.2, uEnergy: 0.5, uColor: new Color("#8ec5ff") },
  vertexShader,
  fragmentShader,
);

extend({ CoreMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    coreMaterial: Record<string, unknown>;
  }
}
