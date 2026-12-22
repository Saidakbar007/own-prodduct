import { useStore } from '../domain/store';
import { Figure } from '../ui/Figure';
import { isStandalone } from '../ui/install';
import { go } from '../ui/router';

export function Welcome() {
  const { look } = useStore();
  return (
    <main className="welcome">
      <div className="glow" />
      <Figure look={look} level={() => 1} />
      <div className="welcome-fade" />
      <strong className="brand">NewLife</strong>
      <div className="welcome-text">
        <h1>Стань сильнее <em>по плану</em></h1>
        <p>Тренировки под твой опыт и другие сферы жизни: стресс, учёба, деньги, люди.</p>
        <button type="button" className="btn" onClick={() => go('start/age')}>Начать</button>
        <button type="button" className="btn ghost" onClick={() => go('settings/data')}>У меня есть копия</button>
        <nav className="welcome-links">{!isStandalone() && <a href="#/settings/install">Установить</a>}<a href="#/settings/rules">Правила</a><a href="#/settings/privacy">Личные данные</a></nav>
      </div>
    </main>
  );
}
