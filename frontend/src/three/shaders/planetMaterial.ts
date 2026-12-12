import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { Color } from "three";

// Планета: градиент освещённой стороны к тени (свет считаем от ядра —
// оно в центре мира, (0,0,0)) + тонкий fresnel-ободок цветом сферы.
// Приглушённые ("скоро") — темнее и частично прозрачные, не просто темнее
// (newlife-universe §Поведение: "приглушены и помечены").
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uBrightness; // 0..1 из уровня сферы
  uniform float uMuted; // 0 обычная, 1 приглушённая ("скоро")
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec3 lightDir = normalize(-vWorldPos); // ядро-источник света в (0,0,0)
    float ndotl = clamp(dot(normalize(vNormal), lightDir), 0.0, 1.0);
    float lit = mix(0.22, 1.0, ndotl);

    float fresnelView = pow(1.0 - max(dot(normalize(vNormal), vViewDir), 0.0), 2.0);

    vec3 base = mix(uColor, uColor * 0.5, uMuted);
    float brightness = mix(0.55, 1.1, uBrightness);
    vec3 shaded = base * lit * brightness;
    vec3 rim = uColor * fresnelView * (uMuted > 0.5 ? 0.35 : 0.75);

    float alpha = mix(1.0, 0.45, uMuted);
    gl_FragColor = vec4(shaded + rim, alpha);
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
