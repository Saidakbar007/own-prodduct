/** Запас жизни в днях: отложенное делим на обязательные траты одного дня. Траты не вписаны: null. */
export const reserveDays = (c: { have: number; spend?: number } | null): number | null => (c?.spend ? Math.floor(c.have / (c.spend / 30)) : null);
