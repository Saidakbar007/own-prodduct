import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { URGENT_CARDS } from './content/kb';
import { canTrain } from './domain/levels';
import { broken, dropBroken, useSaveFailed, useStore } from './domain/store';
import { Check } from './screens/Check';
import { Done } from './screens/Done';
import { Ask, Exercises } from './screens/Exercises';
import { Goals } from './screens/Goals';
import { CardScreen, Knowledge, SphereScreen, Topic } from './screens/Knowledge';
import { Onboarding } from './screens/Onboarding';
import { Own } from './screens/Own';
import { Closed, Programs } from './screens/Programs';
import { Answers } from './screens/Answers';
import { Hurts } from './screens/Hurts';
import { PeakScreen } from './screens/Peak';
import { Report } from './screens/Report';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Today } from './screens/Today';
import { Welcome } from './screens/Welcome';
import { Exam } from './screens/Exam';
import { GaugeScreen } from './screens/Gauge';
import { DebtHelp } from './screens/DebtHelp';
import { HabitHelp } from './screens/HabitHelp';
import { Life } from './screens/Life';
import { LightsOut } from './screens/LightsOut';
import { MethodScreen } from './screens/Method';
import { PathScreen } from './screens/Path';
import { Proof } from './screens/Proof';
import { Speak } from './screens/Speak';
import { WeekScreen } from './screens/Week';
import { Word } from './screens/Word';
import { useWidget } from './ui/widget';
import { WorkoutScreen } from './screens/Workout';
import { Breath, Cushion, Timer } from './screens/Tools';
import { saveFile } from './ui/files';
import { SAVE_FAILED } from './ui/kit';
import { Boundary } from './ui/Boundary';
import { place, useRoute } from './ui/router';
import { useReminders } from './ui/reminders';
import { useTheme } from './ui/theme';

export function App() {
  const s = useStore();
  const route = useRoute();
  const [name, arg, arg2] = route;
  // Вход целиком на тёмном фото, поэтому и цвета там тёмные, в том числе строка состояния.
  useTheme(s.look, !s.profile && isWelcome(name, arg));
  useReminders(s);
  useWidget();
  const path = route.join('/');
  const first = useRef(true);
  useEffect(() => {
    scrollTo(0, place());
    const h = document.querySelector('h1');
    document.title = h?.textContent ? `${h.textContent}. NewLife` : 'NewLife';
    // Чтение с экрана начинается с заголовка нового экрана, а не с места прошлой кнопки.
    if (!first.current && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    first.current = false;
  }, [path]);
  return (
    <>
      <Boundary key={name}>{screen(name, arg, arg2, !!s.profile, canTrain(s.profile), s.profile?.age === 'u14')}</Boundary>
      <Notices busy={name === 'workout' || name === 'report'} />
    </>
  );
}

/** Без профиля открыты только вход, вопросы и часть настроек. */
const isWelcome = (name?: string, arg?: string) => name !== 'start' && !(name === 'card' && URGENT_CARDS.has(arg ?? '')) && !(name === 'settings' && ['data', 'install', 'privacy', 'rules'].includes(arg ?? ''));

function screen(name: string | undefined, arg: string | undefined, arg2: string | undefined, known: boolean, train: boolean, kid: boolean) {
  if (name === 'start') return <Onboarding step={arg ?? 'age'} />;
  // Помощь в беде открыта сразу, ещё до вопросов.
  if (!known && name === 'card' && URGENT_CARDS.has(arg ?? '')) return <CardScreen id={arg!} />;
  if (!known && isWelcome(name, arg)) return <Welcome />;
  if (name === 'settings') return <Settings page={arg} />;
  if (!train && (name === 'check' || name === 'own' || name === 'goals' || name === 'peak' || (name === 'programs' && arg))) return <Closed />;
  // Возраст сменили на «меньше 14»: экраны плана закрыты, а не висят на загрузке.
  if (kid && ['week', 'exam', 'proof', 'word', 'gauge'].includes(name ?? '')) return <Today />;
  switch (name) {
    case 'workout': return <WorkoutScreen />;
    case 'report': return <Report />;
    case 'answers': return <Answers screen={arg} />;
    case 'hurts': return <Hurts />;
    case 'peak': return <PeakScreen />;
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
    case 'train': return <Today page />;
    case 'life': return <Life step={arg} now={arg2 === 'now'} />;
    case 'week': return <WeekScreen page={arg} />;
    case 'method': return <MethodScreen key={arg} id={arg ?? ''} />;
    case 'exam': return <Exam page={arg} />;
    case 'speak': return <Speak key={arg} tool={arg === 'interview' ? 'interview' : 'minute'} />;
    case 'evening': return <LightsOut />;
    case 'proof': return <Proof />;
    case 'word': return <Word />;
    case 'help': return arg === 'habit' ? <HabitHelp first={arg2 === 'first'} /> : <DebtHelp first={arg2 === 'first'} />;
    case 'gauge': return <GaugeScreen id={arg ?? ''} />;
    case 'path': return <PathScreen key={arg} id={arg ?? ''} />;
    default: return <Today />;
  }
}

function Notices({ busy }: { busy: boolean }) {
  const failed = useSaveFailed();
  const [lost, setLost] = useState(broken);
  const { needRefresh: [fresh], updateServiceWorker } = useRegisterSW({
    // Приложение с экрана телефона неделями не перезапускают, поэтому проверяем обновление при каждом возвращении.
    onRegisteredSW: (_url, reg) => { document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg?.update().catch(() => {}); }); },
  });
  if (failed) return <div className="toast" role="alert">{SAVE_FAILED}</div>;
  if (lost) return (
    <div className="toast col" role="alert"><p>Прежние записи не открылись. Мы их не стёрли: сохрани файл, его можно восстановить.</p>
      <div><button type="button" onClick={() => void saveFile('newlife-zapisi.json', lost, 'application/json')}>Сохранить файл</button><button type="button" onClick={() => { dropBroken(); setLost(null); }}>Скрыть</button></div></div>
  );
  // Посреди тренировки не отвлекаем обновлением.
  if (fresh && !busy) return <div className="toast" role="status">Вышла новая версия<button type="button" onClick={() => void updateServiceWorker(true)}>Обновить</button></div>;
  return null;
}
