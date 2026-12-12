import { Vector3 } from "three";

// Камера идёт по дуге, не по прямой (craft.md). Квадратичная кривая Безье
// через контрольную точку, поднятую над прямой линией старт->финиш.
export function arcPoint(start: Vector3, end: Vector3, t: number, lift = 1.4): Vector3 {
  const mid = start.clone().lerp(end, 0.5);
  const control = mid.add(new Vector3(0, lift, 0));
  const a = start.clone().lerp(control, t);
  const b = control.clone().lerp(end, t);
  return a.lerp(b, t);
}

export const FLIGHT_DURATION = 0.8; // сек, в диапазоне 0.7-0.9 из newlife-universe
export const IDLE_DISTANCE = 6.5;
export const MIN_DISTANCE = 3.2;
export const MAX_DISTANCE = 9;
