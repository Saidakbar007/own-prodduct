import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Живое ядро — но цвет строго янтарный (#FFB648), как в blender.html:
// единственное тёплое пятно в холодной сцене. Турбулентность и fresnel
// меняют только ЯРКОСТЬ янтаря (светлее/темнее), не подмешивают холодный
// оттенок темы — иначе пропадает контраст, ради которого это пятно и
// существует.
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
    float n1 = noise(vPos * 2.1 + vec3(uTime * speed, uTime * speed * 0.6, 0.0));
    float n2 = noise(vPos * 3.6 - vec3(0.0, uTime * speed * 0.8, uTime * speed * 0.5));
    float turbulence = mix(n1, n2, 0.5) * (0.35 + uStress * 0.75);

    vec3 viewN = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(viewN, vViewDir), 0.0), 2.2);

    float glow = 0.6 + uEnergy * 0.45;
    // Светлее/темнее того же янтаря — не другой цвет.
    vec3 lighter = min(uColor * 1.6, vec3(1.0));
    vec3 color = mix(uColor * 0.75, lighter, turbulence) * glow;
    color += lighter * fresnel * (0.5 + uEnergy * 0.35);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const CoreMaterial = shaderMaterial(
  { uTime: 0, uStress: 0.2, uEnergy: 0.5, uColor: new Color("#ffb648") },
  vertexShader,
  fragmentShader,
);

extend({ CoreMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    coreMaterial: Record<string, unknown>;
  }
}
