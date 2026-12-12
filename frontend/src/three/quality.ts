// Три уровня качества Вселенной (newlife-universe §Техника) с
// автопонижением по FPS. Не JSX — чистая логика, чтобы её было легко
// протестировать отдельно от рендера.

export type Quality = "high" | "medium" | "low";

export interface QualitySettings {
  dpr: number;
  starCount: number;
  orbitSegments: number;
  shadows: boolean;
}

export const QUALITY_PRESETS: Record<Quality, QualitySettings> = {
  high: { dpr: 1.5, starCount: 900, orbitSegments: 128, shadows: false },
  medium: { dpr: 1.25, starCount: 450, orbitSegments: 80, shadows: false },
  low: { dpr: 1, starCount: 180, orbitSegments: 48, shadows: false },
};

const DOWNGRADE_ORDER: Quality[] = ["high", "medium", "low"];

export function downgrade(current: Quality): Quality {
  const idx = DOWNGRADE_ORDER.indexOf(current);
  return DOWNGRADE_ORDER[Math.min(idx + 1, DOWNGRADE_ORDER.length - 1)];
}

// Скользящее окно FPS: если среднее за последние ~60 кадров падает ниже
// порога дважды подряд — сигнал на понижение качества на одну ступень.
export class FpsMonitor {
  private samples: number[] = [];
  private lastTime = performance.now();
  private lowStreak = 0;
  private readonly threshold: number;
  private readonly windowSize: number;

  constructor(threshold = 24, windowSize = 60) {
    this.threshold = threshold;
    this.windowSize = windowSize;
  }

  tick(): boolean {
    const now = performance.now();
    const dt = now - this.lastTime;
    this.lastTime = now;
    if (dt <= 0) return false;
    this.samples.push(1000 / dt);
    if (this.samples.length > this.windowSize) this.samples.shift();
    if (this.samples.length < this.windowSize) return false;

    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    if (avg < this.threshold) {
      this.lowStreak += 1;
    } else {
      this.lowStreak = 0;
    }
    if (this.lowStreak >= 2) {
      this.lowStreak = 0;
      this.samples = [];
      return true;
    }
    return false;
  }
}
