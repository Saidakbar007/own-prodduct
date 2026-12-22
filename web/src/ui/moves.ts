/**
 * Анимация упражнений: фигура из суставов. Для каждого упражнения заданы два положения,
 * промежуточные кадры считаются так, что длина рук и ног не меняется.
 * Положения нарисованы по описанию из карточки и ждут проверки тренером вместе с ней.
 */
export type V = readonly [number, number];
export type Tone = 'body' | 'near' | 'far' | 'mus' | 'gear' | 'pad' | 'line';
export interface Shape { d: string; t: Tone }
type Mus = 'quad' | 'ham' | 'glute' | 'calf' | 'chest' | 'back' | 'abs' | 'delt' | 'bi' | 'tri' | 'low';

interface Pose {
  hip: V;
  /** Наклон корпуса: 0 стоя, 90 лицом вниз, -90 лёжа на спине. Лицо смотрит вправо. */
  lean: number;
  hand: V; hand2?: V;
  foot: V; foot2?: V;
  /** Куда смотрит носок: 0 вправо, 90 вниз. */
  toe?: number; toe2?: number;
  head?: number;
}
/** Вид спереди или сзади: центр таза, половина рук и ног зеркальна. */
interface FrontPose { hip: V; tall?: number; hand: V; foot: V; }
type Gear =
  | { k: 'bar'; at: 'hand' | 'back' | 'hip'; r?: number }
  | { k: 'db'; both?: boolean }
  | { k: 'cable'; from: V }
  | { k: 'band' }
  | { k: 'pack'; at: 'hand' | 'chest' | 'back' }
  | { k: 'box'; b: readonly [number, number, number, number]; a?: number; front?: boolean }
  | { k: 'line'; p: readonly V[] }
  | { k: 'dot'; c: V; r: number }
  | { k: 'sled' } | { k: 'roller' };
interface Common { mus: Mus[]; gear?: Gear[]; /** Сначала опускание, потом усилие. */ down?: boolean; hold?: boolean; elbow?: 1 | -1; knee?: 1 | -1; ground?: boolean }
export type Move = (Common & { view?: 'side'; a: Pose; b: Pose }) | (Common & { view: 'front' | 'rear'; a: FrontPose; b: FrontPose });

const G = 174;
const st = { foot: [100, G] as V, foot2: [97, G] as V };
const stand: Pose = { hip: [98, 86], lean: 2, hand: [103, 90], ...st };
const bench: Gear = { k: 'box', b: [40, 138, 100, 9] };
const legs: Gear[] = [{ k: 'box', b: [52, 147, 6, 33] }, { k: 'box', b: [122, 147, 6, 33] }];
const lying: Pose = { hip: [118, 128], lean: -90, hand: [64, 72], foot: [160, G], foot2: [156, G] };

export const MOVES: Record<string, Move> = {
  'goblet-squat': { a: { ...stand, hand: [117, 52] }, b: { hip: [76, 134], lean: 26, hand: [119, 100], ...st }, mus: ['quad', 'glute'], gear: [{ k: 'db' }], down: true },
  'home-squat': { a: { ...stand, hand: [150, 42] }, b: { hip: [76, 134], lean: 36, hand: [160, 92], ...st }, mus: ['quad', 'glute'], down: true },
  'back-squat': { a: { ...stand, lean: 6, hand: [94, 38] }, b: { hip: [76, 135], lean: 42, hand: [103, 96], ...st }, mus: ['quad', 'glute'], gear: [{ k: 'bar', at: 'back' }], down: true },
  'box-squat': { a: { ...stand, hand: [150, 42] }, b: { hip: [68, 129], lean: 36, hand: [152, 88], ...st }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [34, 141, 48, 9] }, { k: 'box', b: [40, 150, 6, 30] }, { k: 'box', b: [70, 150, 6, 30] }], down: true },
  'chair-squat': { a: { ...stand, hand: [150, 42] }, b: { hip: [68, 129], lean: 36, hand: [152, 88], ...st }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [38, 141, 46, 7] }, { k: 'box', b: [38, 84, 6, 96] }, { k: 'box', b: [77, 148, 6, 32] }], down: true },
  'leg-press': { a: { hip: [84, 142], lean: -48, hand: [92, 150], foot: [154, 92], foot2: [151, 95], toe: -48 }, b: { hip: [84, 142], lean: -48, hand: [92, 150], foot: [122, 114], foot2: [119, 117], toe: -48 }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [30, 96, 74, 11], a: 42 }, { k: 'box', b: [66, 154, 40, 9] }, { k: 'line', p: [[112, 164], [196, 84]] }, { k: 'sled' }], down: true },
  'db-rdl': { a: { ...stand, hand: [106, 88] }, b: { hip: [74, 92], lean: 74, hand: [115, 134], ...st }, mus: ['ham', 'glute'], gear: [{ k: 'db' }], down: true },
  'barbell-rdl': { a: { ...stand, hand: [106, 88] }, b: { hip: [74, 92], lean: 76, hand: [113, 135], ...st }, mus: ['ham', 'glute'], gear: [{ k: 'bar', at: 'hand' }], down: true },
  'backpack-hinge': { a: { ...stand, hand: [114, 62] }, b: { hip: [74, 92], lean: 76, hand: [112, 103], ...st }, mus: ['ham', 'glute'], gear: [{ k: 'pack', at: 'chest' }], down: true },
  deadlift: { a: { hip: [72, 116], lean: 56, hand: [109, 143], ...st }, b: { ...stand, hand: [107, 88] }, mus: ['ham', 'glute', 'back'], gear: [{ k: 'bar', at: 'hand', r: 31 }] },
  'hip-thrust': { a: { hip: [104, 158], lean: -62, hand: [100, 142], foot: [150, G], foot2: [147, G] }, b: { hip: [110, 130], lean: -88, hand: [106, 120], foot: [150, G], foot2: [147, G] }, mus: ['glute', 'ham'], gear: [{ k: 'box', b: [26, 138, 34, 10] }, { k: 'box', b: [32, 148, 6, 32] }, { k: 'box', b: [48, 148, 6, 32] }, { k: 'bar', at: 'hip', r: 20 }] },
  'home-bridge': { a: { hip: [108, 168], lean: -90, hand: [116, 172], foot: [146, G], foot2: [143, G] }, b: { hip: [106, 142], lean: -119, hand: [117, 172], foot: [146, G], foot2: [143, G] }, mus: ['glute', 'ham'] },
  'single-bridge': { a: { hip: [108, 168], lean: -90, hand: [116, 172], foot: [146, G], foot2: [182, 122], toe2: -60 }, b: { hip: [106, 142], lean: -119, hand: [117, 172], foot: [146, G], foot2: [184, 100], toe2: -60 }, mus: ['glute', 'ham'] },
  'reverse-lunge': { a: { ...stand, hand: [101, 88] }, b: { hip: [92, 126], lean: 8, hand: [100, 129], foot: [126, G], foot2: [50, 161], toe2: 62 }, mus: ['quad', 'glute'], gear: [{ k: 'db', both: true }], down: true },
  'home-lunge': { a: { ...stand, hand: [101, 88], hand2: [128, 76] }, b: { hip: [92, 126], lean: 8, hand: [100, 129], hand2: [130, 88], foot: [126, G], foot2: [50, 161], toe2: 62 }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [126, 84, 60, 7] }, { k: 'box', b: [176, 91, 6, 89] }], down: true },
  'bulgarian-squat': { a: { hip: [98, 92], lean: 8, hand: [106, 95], foot: [114, G], foot2: [44, 134], toe2: 168 }, b: { hip: [84, 128], lean: 18, hand: [101, 130], foot: [114, G], foot2: [44, 134], toe2: 168 }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [12, 142, 44, 9] }, { k: 'box', b: [20, 151, 6, 29] }, { k: 'box', b: [42, 151, 6, 29] }, { k: 'db', both: true }], down: true },
  'home-bulgarian': { a: { hip: [98, 92], lean: 8, hand: [118, 62], foot: [114, G], foot2: [44, 134], toe2: 168 }, b: { hip: [84, 128], lean: 18, hand: [112, 98], foot: [114, G], foot2: [44, 134], toe2: 168 }, mus: ['quad', 'glute'], gear: [{ k: 'box', b: [12, 142, 44, 7] }, { k: 'box', b: [12, 86, 6, 94] }, { k: 'box', b: [48, 149, 6, 31] }, { k: 'pack', at: 'chest' }], down: true },
  'leg-curl': { a: { hip: [96, 128], lean: -12, hand: [118, 124], foot: [180, 116], foot2: [177, 119], toe: -60 }, b: { hip: [96, 128], lean: -12, hand: [118, 124], foot: [128, 168], foot2: [125, 169], toe: 30 }, mus: ['ham'], gear: [{ k: 'box', b: [74, 70, 9, 68], a: -12 }, { k: 'box', b: [82, 140, 48, 9] }, { k: 'box', b: [102, 149, 8, 31] }, { k: 'roller' }] },
  'leg-extension': { a: { hip: [96, 128], lean: -10, hand: [104, 140], foot: [138, 172], foot2: [135, 172], toe: 10 }, b: { hip: [96, 128], lean: -10, hand: [104, 140], foot: [184, 122], foot2: [181, 125], toe: -70 }, mus: ['quad'], gear: [{ k: 'box', b: [74, 70, 9, 68], a: -10 }, { k: 'box', b: [82, 140, 48, 9] }, { k: 'box', b: [102, 149, 8, 31] }, { k: 'roller' }] },
  'sliding-leg-curl': { a: { hip: [106, 144], lean: -117, hand: [116, 172], foot: [146, G], foot2: [143, G], toe: -70 }, b: { hip: [106, 152], lean: -110, hand: [116, 172], foot: [190, 170], foot2: [187, 170], toe: -78 }, mus: ['ham', 'glute'], down: true },
  'calf-raise': { a: { hip: [98, 84], lean: 1, hand: [138, 70], foot: [96, 173], foot2: [93, 173], toe: -16 }, b: { hip: [98, 60], lean: 1, hand: [138, 46], foot: [98, 149], foot2: [95, 149], toe: 48 }, mus: ['calf'], gear: [{ k: 'box', b: [106, 170, 44, 10] }, { k: 'box', b: [138, 20, 6, 150] }] },
  'db-bench': { a: { ...lying, hand: [66, 71] }, b: { ...lying, hand: [76, 116] }, mus: ['chest', 'tri'], gear: [bench, ...legs, { k: 'db' }], down: true },
  'bench-press': { a: { ...lying, hand: [66, 71] }, b: { ...lying, hand: [82, 112] }, mus: ['chest', 'tri'], gear: [bench, ...legs, { k: 'bar', at: 'hand', r: 24 }], down: true },
  'incline-db': { a: { hip: [104, 130], lean: -58, hand: [66, 45], foot: [146, G], foot2: [143, G] }, b: { hip: [104, 130], lean: -58, hand: [79, 88], foot: [146, G], foot2: [143, G] }, mus: ['chest', 'delt'], gear: [{ k: 'box', b: [36, 104, 74, 9], a: 32 }, { k: 'box', b: [92, 142, 34, 9] }, { k: 'box', b: [74, 146, 8, 34] }, { k: 'db' }], down: true },
  'chest-machine': { a: { hip: [84, 128], lean: -6, hand: [102, 90], foot: [126, G], foot2: [123, G] }, b: { hip: [84, 128], lean: -6, hand: [132, 86], foot: [126, G], foot2: [123, G] }, mus: ['chest', 'tri'], gear: [{ k: 'box', b: [61, 62, 9, 76], a: -6 }, { k: 'box', b: [66, 140, 44, 9] }, { k: 'box', b: [82, 149, 8, 31] }, { k: 'line', p: [[60, 40], [150, 40]] }, { k: 'cable', from: [120, 40] }] },
  'db-shoulder': { view: 'front', a: { hip: [100, 122], hand: [32, -46], foot: [22, 48] }, b: { hip: [100, 122], hand: [18, -106], foot: [22, 48] }, mus: ['delt', 'tri'], gear: [{ k: 'box', b: [80, 62, 40, 76] }, { k: 'box', b: [72, 134, 56, 9] }, { k: 'box', b: [96, 143, 8, 34] }, { k: 'db' }] },
  'overhead-press': { a: { ...stand, hand: [113, 34] }, b: { ...stand, lean: 1, hand: [101, -26] }, mus: ['delt', 'tri'], gear: [{ k: 'bar', at: 'hand', r: 22 }] },
  'lat-pulldown': { view: 'rear', a: { hip: [100, 130], hand: [40, -108], foot: [20, 44] }, b: { hip: [100, 130], hand: [40, -58], foot: [20, 44] }, mus: ['back', 'bi'], gear: [{ k: 'box', b: [74, 142, 52, 9] }, { k: 'box', b: [96, 151, 8, 28] }, { k: 'bar', at: 'hand' }, { k: 'cable', from: [100, -6] }] },
  'pull-up': { view: 'rear', a: { hip: [100, 118], hand: [30, -108], foot: [8, 84] }, b: { hip: [100, 72], hand: [30, -62], foot: [8, 84] }, mus: ['back', 'bi'], gear: [{ k: 'bar', at: 'hand' }], ground: false },
  'home-pull-up': { view: 'rear', a: { hip: [100, 118], hand: [30, -108], foot: [8, 84] }, b: { hip: [100, 72], hand: [30, -62], foot: [8, 84] }, mus: ['back', 'bi'], gear: [{ k: 'bar', at: 'hand' }, { k: 'line', p: [[40, -20], [40, 200]] }, { k: 'line', p: [[160, -20], [160, 200]] }], ground: false },
  'assisted-pullup': { view: 'rear', a: { hip: [100, 118], hand: [30, -108], foot: [12, 46] }, b: { hip: [100, 72], hand: [30, -62], foot: [12, 46] }, mus: ['back', 'bi'], gear: [{ k: 'bar', at: 'hand' }, { k: 'sled' }], ground: false },
  'cable-row': { a: { hip: [84, 140], lean: 6, hand: [142, 104], foot: [164, 134], foot2: [161, 137], toe: -72 }, b: { hip: [84, 140], lean: -3, hand: [100, 116], foot: [164, 134], foot2: [161, 137], toe: -72 }, mus: ['back', 'bi'], gear: [{ k: 'box', b: [56, 152, 60, 9] }, { k: 'box', b: [80, 161, 8, 19] }, { k: 'box', b: [172, 112, 7, 40], a: 14 }, { k: 'cable', from: [206, 112] }] },
  'band-row': { a: { hip: [80, 166], lean: 4, hand: [134, 136], foot: [166, 172], foot2: [163, 172], toe: -80 }, b: { hip: [80, 166], lean: -2, hand: [98, 142], foot: [166, 172], foot2: [163, 172], toe: -80 }, mus: ['back', 'bi'], gear: [{ k: 'cable', from: [174, 162] }] },
  'db-row': { a: { hip: [78, 96], lean: 80, hand: [131, 141], hand2: [136, 128], foot: [66, G], foot2: [48, 132], toe2: 180 }, b: { hip: [78, 96], lean: 80, hand: [96, 100], hand2: [136, 128], foot: [66, G], foot2: [48, 132], toe2: 180 }, mus: ['back', 'bi'], gear: [{ k: 'box', b: [40, 138, 110, 9] }, { k: 'box', b: [52, 147, 6, 33] }, { k: 'box', b: [132, 147, 6, 33] }, { k: 'db' }] },
  'backpack-row': { a: { hip: [72, 92], lean: 74, hand: [122, 134], hand2: [146, 124], foot: [82, G], foot2: [62, G] }, b: { hip: [72, 92], lean: 74, hand: [92, 98], hand2: [146, 124], foot: [82, G], foot2: [62, G] }, mus: ['back', 'bi'], gear: [{ k: 'box', b: [136, 134, 44, 7] }, { k: 'box', b: [174, 84, 6, 96] }, { k: 'box', b: [138, 141, 6, 39] }, { k: 'pack', at: 'hand' }] },
  'barbell-row': { a: { hip: [74, 94], lean: 52, hand: [118, 117], ...st }, b: { hip: [74, 94], lean: 52, hand: [98, 90], ...st }, mus: ['back', 'bi'], gear: [{ k: 'bar', at: 'hand', r: 24 }] },
  'lateral-raise': { view: 'front', a: { hip: [100, 88], hand: [30, 2], foot: [16, 86] }, b: { hip: [100, 88], hand: [74, -52], foot: [16, 86] }, elbow: 1, mus: ['delt'], gear: [{ k: 'db' }] },
  'band-lateral': { view: 'front', a: { hip: [100, 88], hand: [30, 2], foot: [16, 86] }, b: { hip: [100, 88], hand: [74, -52], foot: [16, 86] }, elbow: 1, mus: ['delt'], gear: [{ k: 'band' }] },
  'rear-delt': { view: 'rear', a: { hip: [100, 112], tall: 40, hand: [16, 10], foot: [26, 62] }, b: { hip: [100, 112], tall: 40, hand: [75, -36], foot: [26, 62] }, elbow: 1, mus: ['delt'], gear: [{ k: 'box', b: [82, 78, 36, 70] }, { k: 'box', b: [96, 146, 8, 34] }, { k: 'db' }] },
  'cable-fly': { view: 'front', a: { hip: [100, 88], hand: [72, -40], foot: [16, 86] }, b: { hip: [100, 88], hand: [5, -36], foot: [16, 86] }, elbow: 1, mus: ['chest'], gear: [{ k: 'cable', from: [100, 40] }, { k: 'line', p: [[4, -10], [4, 180]] }, { k: 'line', p: [[196, -10], [196, 180]] }] },
  'db-curl': { a: { ...stand, hand: [106, 88] }, b: { ...stand, hand: [117, 40] }, mus: ['bi'], gear: [{ k: 'db' }] },
  'band-curl': { a: { ...stand, hand: [108, 86] }, b: { ...stand, hand: [117, 40] }, mus: ['bi'], gear: [{ k: 'band' }] },
  'triceps-cable': { a: { ...stand, lean: 6, hand: [126, 52] }, b: { ...stand, lean: 6, hand: [112, 86] }, mus: ['tri'], gear: [{ k: 'cable', from: [136, -8] }, { k: 'line', p: [[150, -14], [150, 180]] }] },
  'overhead-triceps': { a: { ...stand, hip: [96, 88], lean: 16, hand: [96, 12], foot: [118, G], foot2: [70, 172], toe2: 20 }, b: { ...stand, hip: [96, 88], lean: 16, hand: [138, -8], foot: [118, G], foot2: [70, 172], toe2: 20 }, mus: ['tri'], gear: [{ k: 'cable', from: [34, 26] }, { k: 'line', p: [[24, -14], [24, 180]] }], elbow: 1 },
  'push-up': { a: { hip: [97, 137], lean: 71, hand: [150, 175], foot: [14, 165], foot2: [12, 165], toe: 80 }, b: { hip: [101, 160], lean: 88, hand: [150, 175], foot: [14, 165], foot2: [12, 165], toe: 80 }, mus: ['chest', 'tri'], down: true },
  'backpack-push-up': { a: { hip: [97, 137], lean: 71, hand: [150, 175], foot: [14, 165], foot2: [12, 165], toe: 80 }, b: { hip: [101, 160], lean: 88, hand: [150, 175], foot: [14, 165], foot2: [12, 165], toe: 80 }, mus: ['chest', 'tri'], gear: [{ k: 'pack', at: 'back' }], down: true },
  'push-up-incline': { a: { hip: [91, 105], lean: 44, hand: [160, 113], foot: [30, 168], foot2: [27, 168], toe: 50 }, b: { hip: [106, 124], lean: 60, hand: [160, 113], foot: [30, 168], foot2: [27, 168], toe: 50 }, mus: ['chest', 'tri'], gear: [{ k: 'box', b: [150, 117, 52, 8] }, { k: 'box', b: [188, 126, 7, 54] }], down: true },
  'push-up-wall': { a: { hip: [96, 90], lean: 14, hand: [164, 44], foot: [74, G], foot2: [71, G] }, b: { hip: [112, 95], lean: 26, hand: [164, 44], foot: [74, G], foot2: [71, G] }, mus: ['chest', 'tri'], gear: [{ k: 'box', b: [168, -16, 9, 196] }], down: true },
  'pike-push-up': { a: { hip: [92, 92], lean: 136, hand: [160, 176], foot: [50, 168], foot2: [47, 168], toe: 46 }, b: { hip: [100, 110], lean: 135, hand: [160, 176], foot: [50, 168], foot2: [47, 168], toe: 46 }, mus: ['delt', 'tri'], down: true },
  dips: { a: { hip: [96, 92], lean: 8, hand: [102, 94], foot: [70, 158], foot2: [66, 156], toe: 70 }, b: { hip: [90, 122], lean: 24, hand: [102, 94], foot: [62, 184], foot2: [58, 182], toe: 70 }, mus: ['chest', 'tri'], gear: [{ k: 'line', p: [[60, 98], [150, 98]] }, { k: 'line', p: [[146, 98], [146, 200]] }], down: true, ground: false },
  plank: { a: { hip: [97, 152], lean: 81, hand: [178, 174], foot: [10, 166], foot2: [8, 166], toe: 80 }, b: { hip: [97, 150.5], lean: 80, hand: [178, 174], foot: [10, 166], foot2: [8, 166], toe: 80 }, mus: ['abs'], hold: true },
  'dead-bug': { a: { hip: [108, 166], lean: -90, hand: [56, 110], hand2: [54, 110], foot: [150, 122], foot2: [148, 122], toe: -40, toe2: -40 }, b: { hip: [108, 166], lean: -90, hand: [6, 152], hand2: [54, 110], foot: [150, 122], foot2: [192, 158], toe: -40, toe2: -60 }, mus: ['abs'], down: true },
  'hanging-leg-raise': { a: { hip: [100, 118], lean: 0, hand: [102, 7], foot: [98, 206], foot2: [95, 206], toe: 60 }, b: { hip: [102, 116], lean: -10, hand: [102, 7], foot: [146, 132], foot2: [143, 134], toe: 40 }, mus: ['abs'], gear: [{ k: 'dot', c: [102, 5], r: 5 }], ground: false, elbow: 1 },
};

/* ---------- геометрия ---------- */
const L = { torso: 54, arm: 30, fore: 28, thigh: 45, shin: 44, foot: 17 };
const rad = (d: number) => (d * Math.PI) / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mv = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const f = (n: number) => n.toFixed(1);
const off = (p: V, n: V, k: number): V => [p[0] + n[0] * k, p[1] + n[1] * k];
const normal = (p: V, q: V): V => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / d, -(q[0] - p[0]) / d]; };

/** Сустав между двумя точками. Возвращает и конец: если цель слишком далеко, рука просто прямая. */
function joint(p: V, q: V, a: number, b: number, side: number): [V, V] {
  let dx = q[0] - p[0], dy = q[1] - p[1];
  let d = Math.hypot(dx, dy) || 0.01;
  const max = a + b - 0.4, min = Math.abs(a - b) + 1;
  const k = d > max ? max / d : d < min ? min / d : 1;
  dx *= k; dy *= k; d *= k;
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x)) * side;
  return [[p[0] + (dx * x + dy * h) / d, p[1] + (dy * x - dx * h) / d], [p[0] + dx, p[1] + dy]];
}
/** Сужающаяся капсула: часть руки, ноги или корпуса. */
function limb(p: V, q: V, r1: number, r2: number): string {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (d < Math.abs(r1 - r2) + 0.1) return dot(r1 > r2 ? p : q, Math.max(r1, r2));
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.acos((r1 - r2) / d);
  const pt = (c: V, r: number, t: number) => `${f(c[0] + r * Math.cos(t))} ${f(c[1] + r * Math.sin(t))}`;
  return `M${pt(p, r1, a + b)}A${f(r1)} ${f(r1)} 0 1 1 ${pt(p, r1, a - b)}L${pt(q, r2, a - b)}A${f(r2)} ${f(r2)} 0 0 1 ${pt(q, r2, a + b)}Z`;
}
const dot = (c: V, r: number) => `M${f(c[0] - r)} ${f(c[1])}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function box([x, y, w, h]: readonly [number, number, number, number], a = 0): string {
  const c: V = [x + w / 2, y + h / 2], s = Math.sin(rad(a)), k = Math.cos(rad(a)), r = Math.min(3.5, w / 2, h / 2);
  const p = (u: number, v: number) => `${f(c[0] + u * k - v * s)} ${f(c[1] + u * s + v * k)}`;
  const X = w / 2, Y = h / 2;
  return `M${p(-X + r, -Y)}L${p(X - r, -Y)}Q${p(X, -Y)} ${p(X, -Y + r)}L${p(X, Y - r)}Q${p(X, Y)} ${p(X - r, Y)}L${p(-X + r, Y)}Q${p(-X, Y)} ${p(-X, Y - r)}L${p(-X, -Y + r)}Q${p(-X, -Y)} ${p(-X + r, -Y)}Z`;
}
const line = (p: readonly V[]) => 'M' + p.map((x) => `${f(x[0])} ${f(x[1])}`).join('L');
/** Мышца вдоль части тела: сдвинута к передней (+) или задней (-) стороне. */
const muscle = (p: V, q: V, r: number, side: number, from = 0.12, to = 0.82, thin = 0.5) => {
  const n = normal(p, q);
  return limb(off(mv(p, q, from), n, r * 0.42 * side), off(mv(p, q, to), n, r * 0.36 * side), r * 0.58, r * thin);
};

function side(m: Move & { a: Pose; b: Pose }, t: number): Shape[] {
  const { a, b } = m, out: Shape[] = [], add = (tone: Tone, ...d: string[]) => d.forEach((x) => out.push({ d: x, t: tone }));
  const hip = mv(a.hip, b.hip, t), lean = mix(a.lean, b.lean, t);
  const sh: V = [hip[0] + L.torso * Math.sin(rad(lean)), hip[1] - L.torso * Math.cos(rad(lean))];
  const ha = lean * 0.92 + mix(a.head ?? 0, b.head ?? 0, t);
  const head: V = [sh[0] + 21 * Math.sin(rad(ha)), sh[1] - 21 * Math.cos(rad(ha))];
  const e = m.elbow ?? -1, kn = m.knee ?? 1;
  const [el, hand] = joint(sh, mv(a.hand, b.hand, t), L.arm, L.fore, e);
  const [el2, hand2] = joint(off(sh, [-1, -1], 1.5), mv(a.hand2 ?? off(a.hand, [-1, -1], 2.5), b.hand2 ?? off(b.hand, [-1, -1], 2.5), t), L.arm, L.fore, e);
  const [k, foot] = joint(hip, mv(a.foot, b.foot, t), L.thigh, L.shin, kn);
  const [k2, foot2] = joint(hip, mv(a.foot2 ?? a.foot, b.foot2 ?? b.foot, t), L.thigh, L.shin, kn);
  const toe = (p: V, d: number): V => [p[0] + L.foot * Math.cos(rad(d)), p[1] + L.foot * Math.sin(rad(d)) + (Math.abs(d) < 12 ? 2.5 : 0)];
  const td = mix(a.toe ?? 0, b.toe ?? 0, t), td2 = mix(a.toe2 ?? a.toe ?? 0, b.toe2 ?? b.toe ?? 0, t);
  const on = (x: Mus) => m.mus.includes(x);
  const front: Shape[] = [];
  for (const g of m.gear ?? []) {
    if (g.k === 'box') (g.front ? front : out).push({ d: box(g.b, g.a), t: 'pad' });
    if (g.k === 'line') add('line', line(g.p));
    if (g.k === 'dot') front.push({ d: dot(g.c, g.r), t: 'gear' });
    if (g.k === 'cable') add('line', line([g.from, hand]));
    if (g.k === 'band') front.push({ d: line([[foot[0] + 8, foot[1] + 4], hand]), t: 'line' });
    if (g.k === 'sled') add('gear', box([foot[0] + 9 - 3, foot[1] - 24, 8, 44], 42));
    if (g.k === 'db' && g.both) add('gear', box([hand2[0] - 12, hand2[1] - 5, 24, 11]));
  }
  // дальняя сторона
  add('far', limb(sh, el2, 7, 5.4), limb(el2, hand2, 5.4, 3.8), limb(hip, k2, 11, 7), limb(k2, foot2, 7, 4.4), limb(foot2, toe(foot2, td2), 4.4, 3.2));
  // корпус
  const back = normal(hip, sh), mid = mv(hip, sh, 0.62);
  if (m.gear?.some((g) => g.k === 'pack' && g.at === 'back')) add('gear', limb(off(mv(hip, sh, 0.45), back, 19), off(mv(hip, sh, 0.92), back, 19), 10, 9));
  add('body', limb(hip, mid, 11.5, 12.5), limb(mid, sh, 13.5, 10), limb(sh, head, 5.5, 5.5), dot(head, 11));
  if (on('glute')) add('mus', limb(off(hip, back, 6), off(mv(hip, k, 0.18), normal(hip, k), -6), 8, 6.5));
  if (on('back')) add('mus', limb(off(mv(hip, sh, 0.42), back, 6), off(mv(hip, sh, 0.92), back, 3.5), 5, 7.5));
  if (on('chest')) add('mus', limb(off(mv(hip, sh, 0.66), back, -7), off(mv(hip, sh, 0.9), back, -5.5), 5.5, 6));
  if (on('abs')) add('mus', limb(off(mv(hip, sh, 0.12), back, -6), off(mv(hip, sh, 0.55), back, -7.5), 4.5, 4.5));
  // ближняя нога
  add('body', limb(hip, k, 11.5, 7.4), limb(k, foot, 7.4, 4.6), limb(foot, toe(foot, td), 4.6, 3.4));
  if (on('quad')) add('mus', muscle(hip, k, 10, 1, 0.16, 0.88));
  if (on('ham')) add('mus', muscle(hip, k, 10, -1, 0.2, 0.9));
  if (on('calf')) add('mus', muscle(k, foot, 8, -1, 0.1, 0.55));
  // снаряд под рукой
  const near = m.gear ?? [];
  for (const g of near) {
    if (g.k === 'bar') {
      const c = g.at === 'hand' ? hand : g.at === 'hip' ? off(off(hip, back, -13), [0, -1], 2) : off(off(sh, back, 10), [0, -1], 1);
      const r = g.r ?? 24;
      front.push({ d: dot(c, r), t: 'gear' }, { d: dot(c, r * 0.62), t: 'pad' }, { d: dot(c, 3.4), t: 'line' });
    }
    if (g.k === 'pack' && g.at === 'chest') add('gear', limb(off(mv(hip, sh, 0.42), back, -21), off(mv(hip, sh, 0.86), back, -20), 10, 9));
    if (g.k === 'pack' && g.at === 'hand') front.push({ d: limb([hand[0], hand[1] + 12], [hand[0], hand[1] + 28], 9, 12), t: 'gear' });
    if (g.k === 'roller') { const n = normal(k, foot); front.push({ d: dot(off(mv(k, foot, 0.88), n, m.mus.includes('ham') ? -10 : 10), 6), t: 'gear' }); }
  }
  const barInHand = near.some((g) => g.k === 'bar');
  if (barInHand) { out.push(...front); front.length = 0; }
  add('near', limb(sh, el, 8, 6), limb(el, hand, 6, 4.2));
  if (on('delt')) add('mus', dot(mv(sh, el, 0.1), 7.4));
  if (on('bi')) add('mus', muscle(sh, el, 7.4, 1, 0.3, 0.86));
  if (on('tri')) add('mus', muscle(sh, el, 7.4, -1, 0.24, 0.9));
  if (near.some((g) => g.k === 'db')) front.push({ d: box([hand[0] - 13, hand[1] - 5.5, 7, 12]), t: 'gear' }, { d: box([hand[0] + 6, hand[1] - 5.5, 7, 12]), t: 'gear' }, { d: box([hand[0] - 8, hand[1] - 1.5, 16, 4]), t: 'gear' });
  add('near', dot(hand, 4.6));
  return [...out, ...front];
}

function frontal(m: Move & { a: FrontPose; b: FrontPose }, t: number): Shape[] {
  const { a, b } = m, out: Shape[] = [], add = (tone: Tone, ...d: string[]) => d.forEach((x) => out.push({ d: x, t: tone }));
  const hip = mv(a.hip, b.hip, t), tall = a.tall ?? L.torso, s: V = [hip[0], hip[1] - tall];
  const h = mv(a.hand, b.hand, t), ft = mv(a.foot, b.foot, t), on = (x: Mus) => m.mus.includes(x);
  const front: Shape[] = [], rear = m.view === 'rear';
  const parts = [-1, 1].map((d) => {
    const sh: V = [s[0] + 19 * d, s[1] + 3], hp: V = [hip[0] + 9 * d, hip[1]];
    const [el, hand] = joint(sh, [hip[0] + h[0] * d, hip[1] + h[1]], L.arm, L.fore, m.elbow === 1 ? d : -d);
    // колени смотрят на зрителя, поэтому нога короче и чуть разведена
    const foot: V = [hip[0] + ft[0] * d, hip[1] + ft[1]];
    const k: V = ft[1] < 80 ? [hp[0] + (ft[0] - 9) * d * 0.9 + 3 * d, hp[1] + Math.min(24, ft[1] * 0.35)] : mv(hp, foot, 0.5);
    return { d, sh, hp, el, hand, foot, k };
  });
  const [l, r] = parts;
  for (const g of m.gear ?? []) {
    if (g.k === 'box') out.push({ d: box(g.b, g.a), t: 'pad' });
    if (g.k === 'line') add('line', line(g.p));
    if (g.k === 'cable') {
      if (m.view === 'front') add('line', line([[5, g.from[1]], l.hand]), line([[195, g.from[1]], r.hand]));
      else add('line', line([g.from, [hip[0], l.hand[1] - 3]]));
    }
    if (g.k === 'band') add('line', line([[l.foot[0], l.foot[1] + 4], l.hand]), line([[r.foot[0], r.foot[1] + 4], r.hand]));
    if (g.k === 'bar') { const y = l.hand[1] - 2; (rear ? out : front).push({ d: box([l.hand[0] - 16, y - 2.5, r.hand[0] - l.hand[0] + 32, 5]), t: 'gear' }); }
    if (g.k === 'sled') add('gear', box([hip[0] - 26, hip[1] + 32, 52, 8]));
  }
  for (const p of parts) {
    const kneel = m.gear?.some((g) => g.k === 'sled');
    add('body', limb(p.hp, p.k, 10.5, 7.4));
    if (!kneel) add('body', limb(p.k, p.foot, 7.4, 4.6), limb(p.foot, [p.foot[0] + 3 * p.d, p.foot[1] + 4], 5, 4.4));
  }
  add('body', limb([s[0], s[1] + 4], [s[0], s[1] - 19], 6, 5.5), dot([s[0], s[1] - 19], 11));
  add('body', `M${f(s[0] - 21)} ${f(s[1] - 1)}Q${f(s[0])} ${f(s[1] - 9)} ${f(s[0] + 21)} ${f(s[1] - 1)}Q${f(s[0] + 23)} ${f(s[1] + tall * 0.36)} ${f(s[0] + 14)} ${f(s[1] + tall * 0.66)}L${f(s[0] + 18)} ${f(hip[1] + 4)}Q${f(s[0])} ${f(hip[1] + 12)} ${f(s[0] - 18)} ${f(hip[1] + 4)}L${f(s[0] - 14)} ${f(s[1] + tall * 0.66)}Q${f(s[0] - 23)} ${f(s[1] + tall * 0.36)} ${f(s[0] - 21)} ${f(s[1] - 1)}Z`);
  for (const p of parts) {
    const x = (k: number) => f(s[0] + k * p.d), y = (k: number) => f(s[1] + tall * k);
    if (on('back')) add('mus', `M${x(1.5)} ${y(0.14)}Q${x(16)} ${y(0.06)} ${x(19)} ${y(0.2)}Q${x(19)} ${y(0.5)} ${x(2)} ${y(0.8)}Z`);
    if (on('chest')) add('mus', `M${x(1.2)} ${y(0.08)}Q${x(12)} ${y(-0.02)} ${x(17)} ${y(0.12)}Q${x(18)} ${y(0.36)} ${x(9)} ${y(0.38)}Q${x(2)} ${y(0.38)} ${x(1.2)} ${y(0.3)}Z`);
    add('near', limb(p.sh, p.el, 7.4, 5.8), limb(p.el, p.hand, 5.8, 4.2));
    if (on('delt')) add('mus', limb(p.sh, mv(p.sh, p.el, 0.3), 7.2, 5.6));
    if (on('bi') || on('tri')) add('mus', limb(mv(p.sh, p.el, 0.36), mv(p.sh, p.el, 0.84), 4.8, 4.2));
    if (m.gear?.some((g) => g.k === 'db')) add('gear', box([p.hand[0] - 6, p.hand[1] - 12, 12, 7]), box([p.hand[0] - 6, p.hand[1] + 5, 12, 7]), box([p.hand[0] - 2, p.hand[1] - 7, 4, 14]));
    add('near', dot(p.hand, 4.6));
  }
  return [...out, ...front];
}

/** Кадр: t от 0 (первое положение) до 1 (второе). Число фигур для одного упражнения всегда одинаковое. */
export function frame(m: Move, t: number): Shape[] {
  const s = m.view ? (m.view === 'side' ? side(m as never, t) : frontal(m as never, t)) : side(m as never, t);
  return m.ground === false ? s : [{ d: 'M-90 181H290', t: 'line' }, ...s];
}
/** Рамка, в которую помещаются оба положения. */
/** Кадр вокруг движения. Отношение сторон следует за позой в пределах от lo до hi. */
export function bounds(m: Move, lo = 1.2, hi = 1.8): string {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const see = (x: number, y: number) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const t of [0, 0.5, 1]) for (const { d, t: tone } of frame({ ...m, ground: false }, t)) {
    if (tone === 'line') continue;
    for (const [, c, args] of d.matchAll(/([MLQAa])([^MLQAaZ]*)/g)) {
      const n = args.trim().split(/\s+/).map(Number), [x, y] = n.slice(-2);
      if (c === 'a') continue;
      see(x, y);
      // круг записан как «M левая точка, a радиус», поэтому добавляем остальные края
      const round = c === 'M' && /^\S+ \S+a(\S+)/.exec(d.slice(1));
      if (round) { const r = +round[1]; see(x + r, y - r); see(x + 2 * r, y + r); }
    }
  }
  if (m.ground !== false) y1 = Math.max(y1, 183);
  let w = x1 - x0 + 24, h = y1 - y0 + 18;
  const ratio = Math.min(hi, Math.max(lo, w / h));
  if (w / h < ratio) w = h * ratio; else h = w / ratio;
  return [(x0 + x1) / 2 - w / 2, y1 + 8 - h, w, h].map((n) => n.toFixed(1)).join(' ');
}
