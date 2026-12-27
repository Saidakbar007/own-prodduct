import { useStore } from '../domain/store';
import { isStandalone } from '../ui/install';
import { Person } from '../ui/Person';
import { go } from '../ui/router';

export function Welcome() {
  const { look } = useStore();
  return (
    <main className="welcome">
      <Person look={look} />
      <div className="welcome-fade" />
      <strong className="brand">NewLife</strong>
      <div className="welcome-text">
        <h1>Стань сильнее <em>по плану</em></h1>
        <p>Тренировки под твой опыт и другие сферы жизни: стресс, учёба, деньги, люди.</p>
        <button type="button" className="btn" onClick={() => go('start/age')}>Начать</button>
        <button type="button" className="btn ghost" onClick={() => go('settings/data')}>У меня есть копия</button>
        <p className="agree">Нажимая «Начать», ты принимаешь <a href="#/settings/rules">правила</a> и <a href="#/settings/privacy">политику конфиденциальности</a>. Данные остаются на телефоне.</p>
        <nav className="welcome-links">{!isStandalone() && <a href="#/settings/install">Установить</a>}<a href="#/card/emo-crisis">Мне плохо</a></nav>
      </div>
    </main>
  );
}
