import { useStore } from '../domain/store';
import { Figure } from '../ui/Figure';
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
        <p>Программа под твой опыт, для зала или дома. Скажем, что делать, как и сколько.</p>
        <button type="button" className="btn" onClick={() => go('start/age')}>Начать</button>
        <button type="button" className="btn ghost" onClick={() => go('settings/data')}>Загрузить свою копию</button>
        <nav className="welcome-links"><a href="#/settings/rules">Правила</a><a href="#/settings/privacy">Личные данные</a></nav>
      </div>
    </main>
  );
}
