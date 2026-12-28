/** Строгая проверка методов и программ. Совет без момента, действия и понятного конца сюда не проходит. Работает в тестах. */
import { ASK, FACTS } from '../../domain/spheres/ask';
import { MOMENTS, NEEDS, type Pack } from '../../domain/spheres/types';
import { card } from '../kb';
import photos from '../photos/photos.json' with { type: 'json' };
import { sourceOf } from './index';

const EVIDENCE = ['высокий', 'средний', 'ограниченный', 'наш совет'];
/** Слова, с которых начинается совет, а не действие. */
const VAGUE = /^(старайся|постарайся|помни|не забывай|регулярно|контролируй|думай о|будь)/i;

export function problems(p: Pack): string[] {
  const out: string[] = [];
  const ids = new Set(p.methods.map((m) => m.id));
  const photo = new Set(photos.map((x) => x.key));
  const goals = new Set(ASK[p.id].goals.map((g) => g.v));
  const seen = new Map<string, string>();
  for (const m of p.methods) {
    const bad = (t: string) => out.push(`${m.id}: ${t}`);
    if (m.sphere !== p.id || !m.id.startsWith(`${p.id}-`)) bad('чужая сфера');
    if (!m.goals.length || m.goals.some((g) => !goals.has(g))) bad('цель');
    if (!m.title || m.title.length > 40) bad(`название ${m.title.length}`);
    if (!m.moments.length || m.moments.some((x) => !MOMENTS.includes(x))) bad('момент');
    if (m.moments.includes('event') !== !!m.trigger || (m.trigger && (m.moments.length > 1 || m.trigger.length > 40))) bad('случай');
    if (m.needs.some((x) => !NEEDS.includes(x))) bad('условия');
    for (const f of [...m.not_for, ...m.only, ...m.boost]) if (!FACTS.has(f)) bad(`нет такого факта ${f}`);
    if (!Number.isInteger(m.days) || m.days < 1 || m.days > 7) bad('раз в неделю');
    if (m.levels.length !== 3) bad('уровней не три');
    m.levels.forEach((l, i) => {
      if (!l.do || l.do.length > 90) bad(`действие ${i}: ${l.do.length} знаков`);
      if (VAGUE.test(l.do)) bad(`действие ${i}: совет, а не действие`);
      if (!l.end || l.end.length > 70) bad(`конец ${i}: ${l.end.length}`);
      if (!(l.min >= 1 && l.min <= 36)) bad(`минуты ${i}`);
      if (i && l.min < m.levels[i - 1].min) bad('сложнее, но короче');
      const was = seen.get(l.do);
      if (was) bad(`повтор ${was}`);
      seen.set(l.do, m.id);
    });
    // 60% от 15 минут это 9: лёгкая версия должна быть по силам любому.
    if (m.levels[0].min > 9) bad('лёгкая версия длиннее 9 минут');
    if (!['start', 'keep', 'push'].includes(m.stage)) bad('этап');
    if (!m.measure || !m.why) bad('замер или причина');
    if (!EVIDENCE.includes(m.evidence_level)) bad('доказанность');
    if (m.evidence_level === 'наш совет' ? m.sources.length : !m.sources.length) bad('источник');
    for (const s of m.sources) if (!sourceOf(p, s)) bad(`нет источника ${s}`);
    if (m.book_checked && !m.book) bad('книга');
    if (m.min_age < 14 || m.status !== 'draft') bad('возраст или статус');
    if (m.conflicts.some((x) => !ids.has(x))) bad('конфликт');
    if (m.card && !card(m.card)) bad('карточка');
    if (!photo.has(m.photo)) bad(`фото ${m.photo}`);
  }
  if (ids.size !== p.methods.length) out.push('одинаковые номера методов');
  if (new Set(p.methods.map((m) => m.title)).size !== p.methods.length) out.push('одинаковые названия методов');
  for (const g of p.programs) {
    const bad = (t: string) => out.push(`${g.id}: ${t}`);
    if (!goals.has(g.goal)) bad('цель');
    if (g.methods.length < 5) bad('мало методов');
    for (const id of g.methods) { const m = p.methods.find((x) => x.id === id); if (!m) bad(`нет метода ${id}`); else if (!m.goals.includes(g.goal)) bad(`${id} не для этой цели`); }
    for (const f of [...g.only, ...g.boost]) if (!FACTS.has(f)) bad(`нет такого факта ${f}`);
    if (!photo.has(g.photo)) bad(`фото ${g.photo}`);
  }
  for (const g of goals) if (!p.programs.some((x) => x.goal === g && !x.only.length)) out.push(`${g}: нет программы для всех`);
  for (const [id, x] of Object.entries(p.sources)) if (!x.title || !/^https:\/\//.test(x.url) || !x.opened) out.push(`источник ${id}`);
  if (!p.gauge.length || p.gauge.length > 3 || p.gauge.some((g) => !g.id || !g.t || !(g.max > 0) || !['up', 'down'].includes(g.better))) out.push('замер');
  return out;
}
