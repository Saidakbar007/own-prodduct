import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './icons';
import { bounds, frame, MOVES } from './moves';

const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
/** Опускание медленнее усилия, на концах короткая пауза. Возвращает положение от 0 до 1 и что сейчас происходит. */
function phase(ms: number, down: boolean): [number, 0 | 1] {
  const go = down ? 1900 : 1000, hold = 350, back = down ? 1000 : 1900, rest = 500;
  const t = ms % (go + hold + back + rest);
  if (t < go) return [ease(t / go), 0];
  if (t < go + hold) return [1, 0];
  if (t < go + hold + back) return [1 - ease((t - go - hold) / back), 1];
  return [0, 1];
}

/** Живая схема движения. Останавливается по нажатию, вне экрана и при отключённой анимации. mini: внутри кнопки, без своих кнопок и подписей. */
export function Move({ id, label, mini = false }: { id: string; label: string; mini?: boolean }) {
  const m = MOVES[id];
  const svg = useRef<SVGSVGElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [play, setPlay] = useState(!calm);
  const at = useRef(0);
  const [first, second] = useMemo(() => (m ? [frame(m, 0), frame(m, 1)] : [[], []]), [m]);
  const view = useMemo(() => m && (mini ? bounds(m, 0.72, 1.1) : bounds(m)), [m, mini]);

  useEffect(() => {
    const el = svg.current;
    if (!m || !el || !play || m.hold) return;
    const paths = el.querySelectorAll('path');
    let raf = 0, last = 0, seen = true;
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    watch.observe(el);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      if (!seen) return;
      at.current += dt;
      const [t, part] = phase(at.current, !!m.down);
      frame(m, t).forEach((s, i) => paths[i]?.setAttribute('d', s.d));
      const w = (part === 0) === !!m.down ? 'медленно' : 'усилие';
      if (word.current && word.current.textContent !== w) word.current.textContent = w;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); watch.disconnect(); };
  }, [m, play]);

  if (!m) return null;
  const still = calm && !play && !m.hold;
  return (
    <span className={mini ? 'move mini' : 'move'}>
      <svg ref={svg} viewBox={view} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
        {first.map((s, i) => <path key={i} className={`mv-${s.t}`} d={s.d} />)}
      </svg>
      {still && !mini && <svg viewBox={view} aria-hidden="true">{second.map((s, i) => <path key={i} className={`mv-${s.t}`} d={s.d} />)}</svg>}
      {mini ? null : m.hold ? <span className="move-word">держи</span> : (
        <>
          {play && <span className="move-word" ref={word} aria-hidden="true">{m.down ? 'медленно' : 'усилие'}</span>}
          <button type="button" className="move-btn" aria-label={play ? 'Остановить показ' : 'Показать движение'} onClick={() => setPlay(!play)}><Icon n={play ? 'pause' : 'play'} s={18} /></button>
        </>
      )}
    </span>
  );
}
