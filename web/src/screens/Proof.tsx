import { useState } from 'react';
import { fmtDay, num, plural } from '../domain/dates';
import { noon, spheresOf } from '../domain/spheres/engine';
import { again, changes, cycleDone, deeds, later, nextCycle, type Change } from '../domain/spheres/gauge';
import { sphereName } from '../domain/spheres/person';
import type { SphereId } from '../domain/spheres/types';
import { useStore } from '../domain/store';
import { saveFile } from '../ui/files';
import { Icon } from '../ui/icons';
import { useIsLight } from '../ui/theme';
import { Screen, TopBar } from '../ui/kit';
import { useToday } from '../ui/now';
import { back, go } from '../ui/router';
import { drawProof } from '../ui/share';
import { update, useSpheres } from '../ui/useSpheres';

const say = (c: Change) => (c.diff > 0 ? `Лучше на ${num(Math.abs(c.after - c.before))}` : c.diff < 0 ? `Хуже на ${num(Math.abs(c.after - c.before))}` : 'Без изменений');
/** Деньги, сон и личные вопросы на картинку сами не попадают. */
const secret = (c: Change) => !!c.gauge.private || c.sphere === 'money' || c.sphere === 'calm';
/** Через 4 недели: те же вопросы и честное «было и стало». */
export function Proof() {
  const s = useStore();
  const x = useSpheres(useToday());
  const light = useIsLight(s.look);
  const [personal, setPersonal] = useState(false);
  const [flip, setFlip] = useState<Partial<Record<SphereId, boolean>>>({});
  const [msg, setMsg] = useState('');
  if (!s.spheres) { queueMicrotask(() => go('', true)); return null; }
  if (!x) return <Screen><TopBar /><h1>Было и стало</h1></Screen>;
  const { sp, ctx, day } = x;
  const wait = again(sp, ctx.packs, day);
  const list = changes(sp, ctx.packs);
  if (!cycleDone(sp, day)) return <Screen><TopBar onBack={() => back('')} /><h1>Ещё рано сравнивать</h1><p className="lead">Нужно 4 недели с начала программы. Мы напомним на «Сегодня».</p></Screen>;
  if (wait.length) return (
    <Screen className="onb">
      <TopBar onBack={() => back('')} />
      <div className="head"><h1>Прошло 4 недели</h1><p>Ответь на те же вопросы, что и в начале. Прежние числа покажем после, чтобы не подсказывать.</p></div>
      <div className="card rows">{wait.map((id) => <a className="row-link" key={id} href={`#/gauge/${id}`}><span>{sphereName(id)}</span><Icon n="next" s={18} /></a>)}</div>
    </Screen>
  );
  const ids = spheresOf(sp, ctx.packs);
  /** Лучше не стало ни по одному числу: по умолчанию предлагаем другие методы. */
  const stuck = (id: SphereId) => list.some((c) => c.sphere === id) && !list.some((c) => c.sphere === id && c.diff > 0);
  const other = (id: SphereId) => flip[id] ?? stuck(id);
  const hidden = list.filter(secret);
  const open = list.filter((c) => personal || !secret(c));
  const share = async () => {
    const png = await drawProof(open.map((c) => ({ t: c.gauge.t, before: num(c.before), after: num(c.after), good: c.diff > 0 })), s.look, light).catch(() => null);
    setMsg(png && await saveFile('newlife-bylo-stalo.png', png, 'image/png') ? '' : 'Картинку не сохранили.');
  };
  return (
    <Screen className="onb">
      <TopBar onBack={() => back('')} />
      <h1>Было и стало</h1>
      {ids.map((id) => {
        const mine = list.filter((c) => c.sphere === id), n = deeds(sp, id);
        return (
          <section className="card col" key={id}>
            <div className="between"><h2>{sphereName(id)}</h2>{n > 0 && <small className="mu">{n} {plural(n, 'дело', 'дела', 'дел')}</small>}</div>
            {mine.map((c) => <div key={c.gauge.id}><p>{c.gauge.t}</p><p className="was"><span><small>Было</small><b>{num(c.before)}</b></span><span className={c.diff > 0 ? 'good' : ''}><small>Стало</small><b>{num(c.after)}</b></span><small>{say(c)}</small></p></div>)}
            {!mine.length && <p className="mu">{later(sp, ctx.packs, id, day) ? `Первый замер был недавно. Сравним ${fmtDay(noon(later(sp, ctx.packs, id, day)!))}.` : 'Чисел для сравнения нет: замер в начале пропущен.'}</p>}
            {stuck(id) && <p>{n < 8 ? 'Дел было мало, поэтому судить рано. Можно взять методы полегче.' : 'Дела сделаны, а число не сдвинулось. Значит, нужен другой путь.'}</p>}
            <label className="check bare"><input type="checkbox" checked={other(id)} onChange={(e) => setFlip({ ...flip, [id]: e.target.checked })} /><span>Взять другие методы</span></label>
          </section>
        );
      })}
      <p className="note">Это твои ответы о себе. Повлиять могли и другие вещи, не только приложение.</p>
      {msg && <p className="note" role="status">{msg}</p>}
      {hidden.length > 0 && <label className="check"><input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} /><span>Показать на картинке личное<small className="mu">Сейчас скрыто: {hidden.length}</small></span></label>}
      <div className="bottom">
        <button type="button" className="btn" onClick={() => { update((q) => nextCycle(q, day, ids.filter(other))); go('week/new', true); }}>Следующие 4 недели</button>
        {open.length > 0 && <button type="button" className="btn-text" onClick={() => void share()}>Сохранить картинкой</button>}
      </div>
    </Screen>
  );
}
