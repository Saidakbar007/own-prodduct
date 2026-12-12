import { useMemo } from "react";
import { CanvasTexture } from "three";

interface Props {
  text: string;
  position: [number, number, number];
  scale?: number;
}

// Подпись планеты как спрайт с текстом на canvas 2D — не drei <Text>
// (troika-three-text), это самая тяжёлая часть бандла Вселенной
// (newlife-ui §Доступность и скорость, бюджет 350 КБ gzip). Спрайт сам
// по себе всегда повёрнут к камере, отдельный Billboard не нужен.
function makeLabelTexture(text: string): { texture: CanvasTexture; width: number; height: number } {
  const fontSize = 28;
  const padding = 8;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `600 ${fontSize}px "Golos Text", sans-serif`;
  const metrics = ctx.measureText(text);
  const width = Math.ceil(metrics.width) + padding * 2;
  const height = fontSize + padding * 2;
  canvas.width = width;
  canvas.height = height;

  ctx.font = `600 ${fontSize}px "Golos Text", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(11,18,32,0.85)";
  ctx.strokeText(text, padding, height / 2);
  ctx.fillStyle = "#eaf3ff";
  ctx.fillText(text, padding, height / 2);

  return { texture: new CanvasTexture(canvas), width, height };
}

export function LabelSprite({ text, position, scale = 1 }: Props) {
  const { texture, width, height } = useMemo(() => makeLabelTexture(text), [text]);
  const aspect = width / height;
  const h = 14 * scale;
  const w = h * aspect;

  return (
    <sprite position={position} scale={[w, h, 1]} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthWrite={false} depthTest={false} />
    </sprite>
  );
}
