import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { canTrain } from './domain/levels';
import { useSaveFailed, useStore } from './domain/store';
import { Check } from './screens/Check';
import { Done } from './screens/Done';
import { Ask, Exercises } from './screens/Exercises';
import { Goals } from './screens/Goals';
import { CardScreen, Knowledge, SphereScreen, Topic } from './screens/Knowledge';
import { Onboarding } from './screens/Onboarding';
import { Own } from './screens/Own';
import { Closed, Programs } from './screens/Programs';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Today } from './screens/Today';
import { Welcome } from './screens/Welcome';
import { WorkoutScreen } from './screens/Workout';
import { Breath, Cushion, Timer } from './screens/Tools';
import { Boundary } from './ui/Boundary';
import { useRoute } from './ui/router';
import { useReminders } from './ui/reminders';
import { useTheme } from './ui/theme';

export function App() {
  const s = useStore();
  const route = useRoute();
  const [name, arg, arg2] = route;
  // Вход целиком на тёмном фото, поэтому и цвета там тёмные, в том числе строка состояния.
  useTheme(s.look, !s.profile && isWelcome(name, arg));
  useReminders(s);
  const path = route.join('/');
  const first = useRef(true);
  useEffect(() => {
    scrollTo(0, 0);
    const h = document.querySelector('h1');
    document.title = h?.textContent ? `${h.textContent}. NewLife` : 'NewLife';
    // Чтение с экрана начинается с заголовка нового экрана, а не с места прошлой кнопки.
    if (!first.current && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    first.current = false;
  }, [path]);
  return (
    <>
      <Boundary key={name}>{screen(name, arg, arg2, !!s.profile, canTrain(s.profile))}</Boundary>
      <Notices busy={name === 'workout'} />
    </>
  );
}

/** Без профиля открыты только вход, вопросы и часть настроек. */
const isWelcome = (name?: string, arg?: string) => name !== 'start' && !(name === 'settings' && ['data', 'install', 'privacy', 'rules'].includes(arg ?? ''));

function screen(name: string | undefined, arg: string | undefined, arg2: string | undefined, known: boolean, train: boolean) {
  if (name === 'start') return <Onboarding step={arg ?? 'age'} />;
  if (!known && isWelcome(name, arg)) return <Welcome />;
  if (name === 'settings') return <Settings page={arg} />;
  if (!train && (name === 'check' || name === 'own' || name === 'goals' || (name === 'programs' && arg))) return <Closed />;
  switch (name) {
    case 'workout': return <WorkoutScreen />;
    case 'check': return <Check />;
    case 'programs': return <Programs page={arg} />;
    case 'own': return <Own />;
    case 'exercises': return <Exercises />;
    case 'ask': return <Ask id={arg} />;
    case 'goals': return <Goals />;
    case 'done': return <Done id={arg ?? ''} />;
    case 'progress': return <Progress spheres={arg === 'spheres'} first={arg2} />;
    case 'tool': return arg === 'breath' ? <Breath /> : arg === 'timer' ? <Timer key={arg2} id={arg2 ?? ''} /> : <Cushion />;
    case 'know': return arg && arg2 ? <Topic sphere={arg} topic={arg2} /> : <Knowledge />;
    case 'sphere': return <SphereScreen name={arg ?? ''} />;
    case 'card': return <CardScreen id={arg ?? ''} />;
    default: return <Today />;
  }
}

function Notices({ busy }: { busy: boolean }) {
  const failed = useSaveFailed();
  const { needRefresh: [fresh], updateServiceWorker } = useRegisterSW();
  if (failed) return <div className="toast" role="alert">Телефон не даёт сохранить данные. Освободи место или выйди из приватного режима.</div>;
  // Посреди тренировки не отвлекаем обновлением.
  if (fresh && !busy) return <div className="toast" role="status">Вышла новая версия<button type="button" onClick={() => void updateServiceWorker(true)}>Обновить</button></div>;
  return null;
}
