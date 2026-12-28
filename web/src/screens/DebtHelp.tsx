import { DEBT_HELP, MONEY_NOTE } from '../content/spheres/help';
import { Screen, TopBar } from '../ui/kit';
import { Calls } from '../ui/Phones';
import { back, go } from '../ui/router';

/** first: показываем до плана, когда человек ответил, что просрочка уже есть. */
export function DebtHelp({ first }: { first: boolean }) {
  return (
    <Screen className="onb">
      {!first && <TopBar onBack={() => back('path/money')} />}
      <div className="head"><h1>Долг не платится</h1><p>Такое можно распутать. Начни с первого шага, остальные по ситуации.</p></div>
      <ol className="stages">{DEBT_HELP.map((x, i) => <li key={x.t}><b>{i + 1}</b><div><h2>{x.t}</h2><p>{x.p}</p>{x.link && <a className="source" href={x.link.url} target="_blank" rel="noreferrer">{x.link.t}</a>}</div></li>)}</ol>
      <section className="col"><h2>Угрожают или приходят домой</h2><Calls list={['102']} /></section>
      <a className="learn" href="#/card/money-debt"><span><small>Карточка</small><b>Как разобрать долги по порядку</b></span></a>
      <p className="note">Правила проверены 28 декабря 2026 года по открытым источникам. {MONEY_NOTE}</p>
      {first && <div className="bottom"><button type="button" className="btn" onClick={() => go('week/new', true)}>Дальше, к моей неделе</button></div>}
    </Screen>
  );
}
