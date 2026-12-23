/** Обычный олимпийский гриф и блины, которые есть почти в каждом зале. */
export const BAR_KG = 20;
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

export function platesPerSide(kg: number): { plates: number[]; rest: number } {
  let side = Math.max(0, kg - BAR_KG) / 2;
  const plates: number[] = [];
  for (const p of PLATES) while (side >= p - 1e-9) { plates.push(p); side -= p; }
  return { plates, rest: side < 1e-9 ? 0 : side };
}
