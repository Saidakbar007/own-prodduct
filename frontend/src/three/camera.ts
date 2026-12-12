import { Vector3 } from "three";

// Камера идёт по дуге, не по прямой (craft.md). Квадратичная кривая Безье
// через контрольную точку, поднятую над прямой линией старт->финиш.
export function arcPoint(start: Vector3, end: Vector3, t: number, lift = 90): Vector3 {
  const mid = start.clone().lerp(end, 0.5);
  const control = mid.add(new Vector3(0, lift, 0));
  const a = start.clone().lerp(control, t);
  const b = control.clone().lerp(end, t);
  return a.lerp(b, t);
}

export const FLIGHT_DURATION = 0.8; // сек, в диапазоне 0.7-0.9 из newlife-universe

// Масштаб мира 1:1 из docs/mockups/blender.html: планеты на орбитах
// 250-490, ядро 44-136. Камера приподнята и наклонена к ядру, чтобы
// орбиты читались как эллипсы (не как линии) — вписываем сцену по
// ВЫСОТЕ портретного кадра, fov=38 (см. Universe.tsx).
export const IDLE_DISTANCE_X = 1050;
export const IDLE_DISTANCE_Y = 540;
export const MIN_DISTANCE = 700;
export const MAX_DISTANCE = 2600;
export const PLANET_APPROACH_OFFSET = 70; // отступ камеры наружу от планеты при перелёте
