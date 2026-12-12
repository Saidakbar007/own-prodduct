import { CanvasTexture } from "three";

// Радиальный спрайт-ореол (как glowTex() в docs/mockups/blender.html) —
// строится один раз на canvas 2D, не перерисовывается в рендере.
const cache = new Map<string, CanvasTexture>();

export function glowTexture(hexColor: string): CanvasTexture {
  const cached = cache.get(hexColor);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, hexColor);
  gradient.addColorStop(0.35, hexColor + "59"); // ~35% alpha
  gradient.addColorStop(1, hexColor + "00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  cache.set(hexColor, texture);
  return texture;
}
