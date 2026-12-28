import { HABIT_HELP } from '../content/spheres/help';
import { isMinor } from '../domain/levels';
import { useStore } from '../domain/store';
import { Screen, TopBar } from '../ui/kit';
import { Calls } from '../ui/Phones';
import { back, go } from '../ui/router';

/** first: показываем до плана, когда человек ответил про алкоголь, наркотики или ставки. */
export function HabitHelp({ first }: { first: boolean }) {
  const s = useStore();
  const minor = !!s.profile && isMinor(s.profile.age);
  return (
    <Screen className="onb">
      {!first && <TopBar onBack={() => back('path/character')} />}
      <div className="head"><h1>Это лечится</h1><p>Дело не в силе воли, и одному справляться не нужно.{minor && ' Начни со взрослого, которому доверяешь.'}</p></div>
      <section className="card col"><h2>Звони сразу</h2><p>Судороги, сильная дрожь, видения или мысли навредить себе.</p><Calls list={['103', '112']} /></section>
      <ol className="stages">{HABIT_HELP.map((x, i) => <li key={x.t}><b>{i + 1}</b><div><h2>{x.t}</h2><p>{x.p}</p></div></li>)}</ol>
      <a className="learn" href="#/card/emo-when-help"><span><small>Карточка</small><b>Когда пора к специалисту</b></span></a>
      <a className="learn" href="#/card/money-gambling"><span><small>Карточка</small><b>Ставки и онлайн-казино</b></span></a>
      <p className="note">Врач этот экран пока не проверял. Ответ остаётся только на твоём телефоне.</p>
      {first && <div className="bottom"><button type="button" className="btn" onClick={() => go('week/new', true)}>Дальше, к моей неделе</button></div>}
    </Screen>
  );
}
