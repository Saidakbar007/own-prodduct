import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Живое ядро (newlife-universe §Живое ядро): энергия чек-ина = яркость и
// скорость пульса, стресс = турбулентность поверхности. Геометрия гладкая
// (сфера без смещения вершин — на редкой сетке смещение даёт гранёный
// "камень"), турбулентность и fresnel-свечение по краю — целиком в цвете.
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    vPos = position;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uEnergy;
  uniform float uStress;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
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
    float speed = 0.2 + uEnergy * 0.35;
    // Два слоя шума, плывущих в разные стороны — "движение внутри", не
    // статичная мраморная текстура.
    float n1 = noise(vPos * 2.1 + vec3(uTime * speed, uTime * speed * 0.6, 0.0));
    float n2 = noise(vPos * 3.6 - vec3(0.0, uTime * speed * 0.8, uTime * speed * 0.5));
    float turbulence = mix(n1, n2, 0.5) * (0.35 + uStress * 0.75);

    vec3 viewN = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(viewN, vViewDir), 0.0), 2.2);

    vec3 base = mix(uColor, uColor2, turbulence * 0.6);
    float glow = 0.55 + uEnergy * 0.5;
    vec3 color = base * (0.55 + turbulence * 0.35) * glow;
    color += uColor2 * fresnel * (0.8 + uEnergy * 0.6);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const CoreMaterial = shaderMaterial(
  { uTime: 0, uStress: 0.2, uEnergy: 0.5, uColor: new Color("#8ec5ff"), uColor2: new Color("#bfd8ff") },
  vertexShader,
  fragmentShader,
);

extend({ CoreMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    coreMaterial: Record<string, unknown>;
  }
}
