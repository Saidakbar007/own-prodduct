import themes from '../content/themes.json' with { type: 'json' };
import type { Look } from '../domain/types';

export interface ShareCard { big: string; title: string; done: number; total: number; perWeek: number; lines: [string, string][] }

const W = 1080;
const H = 1350;
const NUM = "'Sofia Sans Extra Condensed', 'Arial Narrow', sans-serif";
const TEXT = "'Onest Variable', system-ui, sans-serif";

/** Картинка с итогом тренировки. Рисуется на телефоне, никуда не уходит, пока человек сам не отправит. */
export async function drawResult(c: ShareCard, look: Look, light: boolean): Promise<Blob | null> {
  const t = themes[`${look.color}-${light ? 'light' : 'dark'}`];
  await Promise.all([document.fonts.load(`800 400px ${NUM}`, `${c.big}Я`), document.fonts.load(`600 40px ${TEXT}`, 'Яa')]);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d')!;
  const text = (s: string, px: number, py: number, font: string, color: string, max = W - 160, align: CanvasTextAlign = 'left') => {
    x.font = font; x.fillStyle = color; x.textAlign = align; x.fillText(s, px, py, max);
  };
  x.fillStyle = t.bg; x.fillRect(0, 0, W, H);
  text('NewLife', 80, 130, `700 44px ${TEXT}`, t.tx);
  text(c.big, 72, 560, `800 480px ${NUM}`, t.mark);
  text(c.title, 80, 660, `700 60px ${TEXT}`, t.tx);

  const weeks = Math.ceil(c.total / c.perWeek);
  const slot = (W - 160) / weeks;
  const gap = Math.max(3, 14 - weeks);
  const pw = Math.min(34, (slot * 0.78) / c.perWeek - gap);
  x.fillStyle = t.rod;
  x.fillRect(80, 797, W - 160, 12);
  for (let i = 0; i < c.total; i++) {
    const h = i % 2 ? 105 : 150;
    const wk = Math.floor(i / c.perWeek);
    const left = 80 + wk * slot + (slot - c.perWeek * (pw + gap) + gap) / 2 + (i % c.perWeek) * (pw + gap);
    x.fillStyle = i < c.done ? t.mark : t.pl;
    x.beginPath(); x.roundRect(left, 803 - h / 2, pw, h, Math.min(10, pw / 3)); x.fill();
  }
  text(`${c.done} из ${c.total} тренировок программы`, 80, 960, `400 38px ${TEXT}`, t.mu);
  c.lines.slice(0, 3).forEach(([a, b], i) => {
    const y = 1070 + i * 84;
    text(a, 80, y, `600 42px ${TEXT}`, t.tx, 640);
    // Число крупным шрифтом, слово обычным: в узком шрифте у «т» и «в» болгарские формы.
    const [, n, unit] = /^(.*?[\d,]+)\s*(.*)$/.exec(b) ?? [b, b, ''];
    text(unit, W - 80, y, `600 34px ${TEXT}`, t.mark, 160, 'right');
    const shift = x.measureText(unit).width + 14;
    text(n.replace('помощь ', ''), W - 80 - shift, y, `800 72px ${NUM}`, t.mark, 200, 'right');
  });
  return new Promise((r) => cv.toBlob(r, 'image/png'));
}

/** «Было и стало» за 4 недели. Личные строки сюда попадают, только если человек их включил. */
export async function drawProof(rows: { t: string; before: string; after: string; good: boolean }[], look: Look, light: boolean): Promise<Blob | null> {
  const t = themes[`${look.color}-${light ? 'light' : 'dark'}`];
  await Promise.all([document.fonts.load(`800 200px ${NUM}`, '0123456789Б'), document.fonts.load(`600 40px ${TEXT}`, 'Яa')]);
  const cv = document.createElement('canvas');
  const list = rows.slice(0, 4);
  cv.width = W;
  cv.height = 470 + list.length * 290;
  const x = cv.getContext('2d')!;
  const put = (s: string, px: number, py: number, font: string, color: string, max = W - 160) => { x.font = font; x.fillStyle = color; x.fillText(s, px, py, max); };
  x.fillStyle = t.bg; x.fillRect(0, 0, W, cv.height);
  put('NewLife', 80, 130, `700 44px ${TEXT}`, t.tx);
  put('БЫЛО И СТАЛО', 76, 300, `800 150px ${NUM}`, t.tx);
  put('4 недели', 80, 366, `400 40px ${TEXT}`, t.mu);
  list.forEach((r, i) => {
    const y = 470 + i * 290;
    // Вопрос в две строки, если длинный.
    x.font = `600 38px ${TEXT}`;
    const lines: string[] = [''];
    for (const w of r.t.split(' ')) { const next = `${lines[lines.length - 1]} ${w}`.trim(); if (x.measureText(next).width > W - 160 && lines.length < 2) lines.push(w); else lines[lines.length - 1] = next; }
    lines.forEach((l, k) => put(l, 80, y + k * 48, `600 38px ${TEXT}`, t.tx));
    const base = y + (lines.length > 1 ? 188 : 150);
    put('было', 80, base, `400 34px ${TEXT}`, t.mu);
    put(r.before, 180, base, `800 130px ${NUM}`, t.mu, 300);
    put('стало', 500, base, `400 34px ${TEXT}`, t.mu);
    put(r.after, 620, base, `800 130px ${NUM}`, r.good ? t.mark : t.tx, 380);
  });
  return new Promise((r) => cv.toBlob(r, 'image/png'));
}
