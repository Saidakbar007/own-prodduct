import { useEffect, useState } from 'react';
import { card, visibleCards } from '../content/kb';
import { isMinor } from '../domain/levels';
import { plural } from '../domain/dates';
import { dayKey, markToday } from '../domain/practices';
import { setState, useStore } from '../domain/store';
import { Icon } from '../ui/icons';
import { DraftBadge, Screen, Sheet, Stepper, TopBar } from '../ui/kit';
import { coverOf, Photo } from '../ui/Photo';
import { back } from '../ui/router';
import moneyTool from '../content/spheres/money/tool.json';
import { ageOf } from '../domain/spheres/person';
import { reserveDays } from '../domain/spheres/reserve';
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
  const { cushion: saved, spheres, profile, brain } = useStore();
  const [buy, setBuy] = useState(false);
  const c = saved ?? { goal: 1_000_000, have: 0, save: 200_000 };
  const set = (p: Partial<typeof c>) => setState({ cushion: { ...c, ...p } });
  const days = reserveDays(c);
  const share = c.goal ? Math.min(1, c.have / c.goal) : 0;
  const rest = Math.max(0, c.goal - c.have);
  const months = c.save ? Math.ceil(rest / c.save) : null;
  return (
    <Screen>
      <TopBar onBack={() => back(spheres ? 'path/money' : 'card/money-cushion')} />
      <div className="head"><h1>Запас жизни</h1><p>На сколько дней хватит отложенного, если новых денег не будет.</p></div>
      <section className="card col">
        {days === null ? <p>Впиши, сколько отложено и сколько уходит в месяц на обязательное.</p> : <p className="know-n"><b>{days.toLocaleString('ru-RU')}</b><span>{plural(days, 'день', 'дня', 'дней')} запаса</span></p>}
        <div className="money"><Stepper label="Уже отложено, сум" value={c.have} step={STEP} max={1e9} onChange={(have) => set({ have })} /><Stepper label="Обязательные траты в месяц, сум" value={c.spend ?? 0} step={STEP} max={1e9} onChange={(spend) => set({ spend })} /></div>
      </section>
      <button type="button" className="learn plain" onClick={() => setBuy(true)}><Icon n="coin" s={26} /><span><small>Перед покупкой</small><b>Сколько дней она заберёт</b></span><Icon n="next" s={20} /></button>
      <h2>Первая цель: сумма последней внезапной траты</h2>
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
        <Stepper label="Откладываю в месяц, сум" value={c.save} step={STEP} max={1e9} onChange={(save) => set({ save })} />
      </section>
      <p className="note">Числа остаются на телефоне. Это общая информация, а не личный финансовый совет.</p>
      {buy && <Buy have={c.have} spend={c.spend ?? 0} age={spheres ? ageOf({ profile, brain }) : 14} onClose={() => setBuy(false)} />}
    </Screen>
  );
}

/** Перед покупкой: цена в днях запаса и вопросы. Решает человек, приложение не запрещает. */
function Buy({ have, spend, age, onClose }: { have: number; spend: number; age: number; onClose: () => void }) {
  const [price, setPrice] = useState(0);
  const took = spend ? Math.round(price / (spend / 30)) : null;
  // Чем больше дней забирает вещь, тем больше вопросов.
  const level = took === null || took < 3 ? 0 : took < 10 ? 1 : 2;
  const list = moneyTool.items.filter((q) => q.level <= level && (q.min_age ?? 0) <= age);
  const left = reserveDays({ have: Math.max(0, have - price), spend });
  return (
    <Sheet title="Перед покупкой" onClose={onClose}>
      <h2>Перед покупкой</h2>
      <div className="money"><Stepper label="Сколько стоит, сум" value={price} step={STEP} max={1e9} onChange={setPrice} /></div>
      <div role="status">{price > 0 && (took === null ? <p className="note">Впиши обязательные траты месяца, и посчитаем цену в днях.</p> : <p className="know-n"><b>{took.toLocaleString('ru-RU')}</b><span>{plural(took, 'день', 'дня', 'дней')} запаса заберёт{left !== null && <small className="mu">{price > have ? 'Отложенного на неё не хватает' : `Останется ${left} ${plural(left, 'день', 'дня', 'дней')}`}</small>}</span></p>)}</div>
      {price > 0 && <ul className="ok-list">{[...list].sort((a, b) => b.level - a.level).slice(0, 5).map((q) => <li key={q.t}><Icon n="next" s={18} />{q.t}</li>)}</ul>}
      <button type="button" className="btn" onClick={onClose}>Понятно</button>
    </Sheet>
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
