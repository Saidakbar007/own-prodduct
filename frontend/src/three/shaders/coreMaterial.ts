import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Живое ядро (newlife-universe §Живое ядро): энергия чек-ина = яркость и
// скорость пульса, стресс = турбулентность поверхности. Процедурный шум
// (не текстура), разница между 25% и 90% стресса видна сразу по амплитуде.
// Геометрия сферы остаётся идеально гладкой (без смещения вершин) —
// турбулентность выражена только цветом/яркостью поверхности, иначе на
// редкой сетке получается гранёный "камень" вместо мягкого свечения.
const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uEnergy;
  uniform float uStress;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x);
    float b = mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x);
    return mix(a, b, f.y);
  }

  void main() {
    float speed = 0.25 + uEnergy * 0.4;
    float turbulence = noise(vPos * 2.4 + uTime * speed) * (0.3 + uStress * 0.8);
    float rim = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 1.6);
    float glow = 0.6 + uEnergy * 0.4;
    vec3 color = uColor * (0.65 + turbulence * 0.45) * glow;
    color += uColor * rim * 0.45;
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
