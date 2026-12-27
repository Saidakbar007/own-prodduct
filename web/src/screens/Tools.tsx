import { useEffect, useState } from 'react';
import { card, visibleCards } from '../content/kb';
import { isMinor } from '../domain/levels';
import { plural } from '../domain/dates';
import { dayKey, markToday } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { DraftBadge, Screen, Stepper, TopBar } from '../ui/kit';
import { coverOf, Photo } from '../ui/Photo';
import { back } from '../ui/router';
import { primeSound, signal, useWakeLock } from '../ui/signal';

/** Счёт и длительность взяты из карточки «Успокоиться за пять минут». */
const IN = 4;
const OUT = 6;
const TOTAL = 300;

export function Breath() {
  const [on, setOn] = useState(false);
  const [sec, setSec] = useState(0);
  useWakeLock();
  const end = sec >= TOTAL;
  useEffect(() => {
    if (!on) return;
    // Считаем по часам: в фоне телефон замедляет таймеры.
    const start = Date.now() - sec * 1000;
    const t = setInterval(() => {
      const s = Math.min(TOTAL, Math.floor((Date.now() - start) / 1000));
      setSec(s);
      if (s >= TOTAL) {
        setOn(false);
        setState((x) => ({ practices: markToday(x.practices, 'stress-breath', Date.now()) }));
      }
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  const at = sec % (IN + OUT);
  const inhale = at < IN;
  const left = TOTAL - sec;
  return (
    <main className="breath on-photo">
      <Photo name="Стресс" size="hero" />
      <h1 className="sr">Дыхание</h1>
      <div className="breath-top">
        <button type="button" className="ib" aria-label="Закрыть" onClick={() => back('card/stress-breath')}><Icon n="x" /></button>
        <b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
      </div>
      <div className="breath-stage" style={{ '--sc': on ? (inhale ? 1 : 0.62) : 0.8, '--dur': on ? `${inhale ? IN : OUT}s` : '.6s' } as React.CSSProperties}>
        <i /><i /><i />
        <div><b aria-live="polite">{end ? 'Готово' : on ? (inhale ? 'Вдох' : 'Выдох') : sec ? 'Пауза' : 'Начнём?'}</b>{on && <span>{inhale ? IN - at : IN + OUT - at}</span>}</div>
      </div>
      <p>Вдох носом на {IN}, выдох на {OUT}. Закружилась голова: дыши как обычно.</p>
      <button type="button" className="btn" onClick={() => { if (end) setSec(0); setOn(!on); }}>
        {end ? 'Ещё раз' : on ? 'Пауза' : sec ? 'Продолжить' : 'Начать, 5 минут'}
      </button>
    </main>
  );
}

const WAVE = `M0 12${'q20 -12 40 0t40 0'.repeat(5)}V260H0z`;
const STEP = 100_000;

export function Cushion() {
  const saved = useStore().cushion;
  const c = saved ?? { goal: 1_000_000, have: 0, save: 200_000 };
  const set = (p: Partial<typeof c>) => setState({ cushion: { ...c, ...p } });
  const share = c.goal ? Math.min(1, c.have / c.goal) : 0;
  const rest = Math.max(0, c.goal - c.have);
  const months = c.save ? Math.ceil(rest / c.save) : null;
  return (
    <Screen>
      <TopBar onBack={() => back('card/money-cushion')} />
      <div className="head"><h1>Запас на чёрный день</h1><p>Первая цель: сумма твоей последней внезапной траты.</p></div>
      <DraftBadge card={card('money-cushion')!} />
      <section className="jar-row">
        <div className="jar" role="img" aria-label={`Банка заполнена на ${Math.floor(share * 100)}%`}>
          <div><svg aria-hidden="true" viewBox="0 0 400 260" width="400" height="260" style={{ transform: `translateY(${Math.round(168 - share * 172)}px)` }}><path d={WAVE} /></svg></div>
        </div>
        <div className="col">
          <div><b className="jar-n">{Math.floor(share * 100)}%</b><small className="mu">уже собрано</small></div>
          <b>{!rest ? 'Первая цель собрана' : months === null ? 'Отложи хоть немного' : months > 600 ? 'С таким взносом больше 50 лет. Прибавь хоть немного' : `Ещё ${months} ${plural(months, 'месяц', 'месяца', 'месяцев')}`}</b>
          {rest > 0 && <small className="mu">осталось {rest.toLocaleString('ru-RU')} сум</small>}
        </div>
      </section>
      <section className="card col money">
        <Stepper label="Последняя внезапная трата, сум" value={c.goal} step={STEP} min={10_000} max={1e9} onChange={(goal) => set({ goal })} />
        <Stepper label="Уже отложено, сум" value={c.have} step={STEP} max={1e9} onChange={(have) => set({ have })} />
        <Stepper label="Откладываю в месяц, сум" value={c.save} step={STEP} max={1e9} onChange={(save) => set({ save })} />
      </section>
      <p className="note">Числа остаются на телефоне. Это общая информация, а не личный финансовый совет.</p>
    </Screen>
  );
}

/** Минуты взяты из текста самих карточек. «Телефон в другой комнате» сюда не входит: там таймер в телефоне мешал бы. */
export const TIMERS: Record<string, number> = {
  'emo-write': 15, 'char-start': 5, 'career-practice': 30, 'stress-nature': 20,
  'stress-worry-time': 15, 'emo-low-mood': 10, 'couple-third-view': 7, 'stress-break': 5,
  'stress-move': 20, 'emo-anger': 20, 'emo-move': 10, 'focus-walk': 10, 'focus-mindful': 5, 'char-awe': 15,
};

export function Timer({ id }: { id: string }) {
  const { profile, practices } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const c = card(id);
  const [again] = useState(() => practices.some((p) => p.card === id && p.days.includes(dayKey(Date.now()))));
  const total = (TIMERS[id] ?? 5) * 60;
  const [until, setUntil] = useState<number | null>(null);
  const [left, setLeft] = useState(total);
  useWakeLock();
  useEffect(() => {
    if (until === null) return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(s);
      if (s) return;
      setUntil(null);
      signal();
      setState((x) => ({ practices: markToday(x.practices, id, Date.now()) }));
    };
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [until, id]);
  if (c?.type !== 'knowledge' || !TIMERS[id] || !visibleCards(minor).includes(c)) return <Screen><TopBar /><h1>Таймер не найден</h1></Screen>;
  const end = left === 0;
  const on = until !== null;
  return (
    <main className="breath timer on-photo">
      <Photo name={coverOf(c)} size="hero" />
      <div className="breath-top"><button type="button" className="ib" aria-label="Закрыть" onClick={() => back(`card/${id}`)}><Icon n="x" /></button></div>
      <div className="timer-stage">
        <svg aria-hidden="true" viewBox="0 0 132 132"><circle cx="66" cy="66" r="60" /><circle cx="66" cy="66" r="60" className="run" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - left / total} /></svg>
        <b role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
      </div>
      <h1>{end ? 'Готово, дело засчитано' : c.title}</h1>
      <p>{end ? again ? 'Сегодня это дело уже было засчитано.' : 'Луч этой сферы стал длиннее.' : c.action}</p>
      <button type="button" className="btn" onClick={() => {
        primeSound();
        if (on) setUntil(null);
        else { const from = end ? total : left; setLeft(from); setUntil(Date.now() + from * 1000); }
      }}>{on ? 'Пауза' : end ? 'Ещё раз' : left < total ? 'Продолжить' : `Начать, ${TIMERS[id] ?? 5} ${plural(TIMERS[id] ?? 5, 'минута', 'минуты', 'минут')}`}</button>
    </main>
  );
}
