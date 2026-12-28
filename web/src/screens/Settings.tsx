import { useRef, useState } from 'react';
import { LEGAL, LEGAL_DATE } from '../content/legal';
import { SOURCES } from '@baza/brain';
import { answersOf, isCareful, saveAnswers, syncPlan } from '../domain/brain';
import { plural, WEEKDAYS } from '../domain/dates';
import { isMinor } from '../domain/levels';
import { isBaza, program } from '../domain/programs';
import { dropVoice } from '../domain/voice';
import { READY } from '../content/spheres';
import { openSpheres } from '../domain/spheres/person';
import { parseState, setState, useStore, wipe } from '../domain/store';
import type { Plan } from '../domain/types';
import { calendarFile, forgetFiles, saveCopy, saveFile } from '../ui/files';
import { isIOS, isStandalone, useInstallPrompt } from '../ui/install';
import { native } from '../ui/native';
import { askReminders } from '../ui/reminders';
import { Icon } from '../ui/icons';
import { Screen, Sheet, TopBar } from '../ui/kit';
import { back, go } from '../ui/router';
import { InstallPic, type Pic } from '../ui/InstallPic';
import { DayPicker, LookPicker } from './Onboarding';

type Step = [pic: Pic, text: string, more?: string];
/** Названия кнопок по русской справке Apple для iOS 26. */
const IOS_STEPS: Step[] = [
  ['dots', 'В Safari нажми три точки справа от адреса', 'Их нет? Сразу ищи квадрат со стрелкой вверх.'],
  ['share', 'Нажми «Поделиться»'],
  ['home', 'Выбери «На экран „Домой“»', 'Не видно? Прокрути вниз и открой «Редактировать действия».'],
  ['toggle', 'Оставь «Открыть как веб-приложение» и нажми «Добавить»'],
  ['icon', 'Открывай NewLife со своего экрана'],
];
const ANDROID_STEPS: Step[] = [
  ['top', 'В Chrome нажми три точки в углу'],
  ['install', 'Выбери «Установить приложение»', 'Пункт может называться «Добавить на главный экран».'],
  ['icon', 'Открывай NewLife со своего экрана'],
];

const COLOR = { lime: 'Лайм', fire: 'Огонь', ice: 'Лёд' };
const MODE = { dark: 'тёмная', light: 'светлая', auto: 'как в телефоне' };

export function Settings({ page }: { page?: string }) {
  if (page === 'look') return <Page><LookPicker /></Page>;
  if (page === 'plan') return <PlanPage />;
  if (page === 'about') return <AboutPage />;
  if (page === 'install') return <InstallPage />;
  if (page === 'data') return <DataPage />;
  if (page === 'privacy' || page === 'rules') return <LegalPage id={page} />;
  return <Home />;
}

const Page = ({ children }: { children: React.ReactNode }) => <Screen><TopBar onBack={() => back('settings')} />{children}</Screen>;

function Home() {
  const { plan, look, workouts, brain, profile, hurts, peak, spheres } = useStore();
  const minor = !!profile && isMinor(profile.age);
  const known = !!brain?.client.profile && profile?.access === 'program';
  const Row = ({ to, t, s }: { to: string; t: string; s: string }) => (
    <a className="row-link" href={`#/${to}`}><span>{t}<small className="mu">{s}</small></span><Icon n="next" s={18} /></a>
  );
  return (
    <Screen>
      <TopBar onBack={() => back('')} />
      <h1>Настройки</h1>
      <div className="card rows">
        {plan && <Row to="settings/plan" t="Дни и время" s={`${[...plan.days].sort().map((d) => WEEKDAYS[d]).join(', ')} в ${plan.time}`} />}
        {known && <Row to="programs/pick" t={plan ? 'Сменить программу' : 'Выбрать программу'} s={plan ? program(plan.programId).title : 'По твоим ответам'} />}
        {known ? <Row to="answers" t="Мои ответы" s="Поменять любой ответ, пройти анкету заново или начать начисто" /> : <Row to="start/age" t={plan ? 'Сменить программу' : 'Подобрать программу'} s={plan ? program(plan.programId).title : 'Место, опыт и цель'} />}
        {known && <Row to="hurts" t="Больные места" s={hurts.length ? 'Что бережём сейчас и что заменили' : 'Что-то болит? Уберём нагрузку оттуда'} />}
        {known && !minor && <Row to="peak" t="Подготовка к рекорду" s={peak ? 'План до дня рекорда' : 'План к выбранному дню'} />}
        {(spheres || openSpheres(profile, READY).length > 0) && <Row to="life" t="Моя неделя" s={spheres ? 'Поменять ответы о жизни и сферы' : 'План для учёбы и других сфер'} />}
        <Row to="settings/look" t="Стиль" s={`${COLOR[look.color]}, тема ${MODE[look.mode]}`} />
      </div>
      <div className="card rows">
        {!isStandalone() && <Row to="settings/install" t="Поставить на телефон" s="Как обычное приложение" />}
        <Row to="settings/data" t="Мои данные" s={`Копия, удаление, начать начисто. ${workouts.length} ${plural(workouts.length, 'тренировка', 'тренировки', 'тренировок')} на этом телефоне`} />
      </div>
      <div className="card rows">
        <Row to="settings/privacy" t="Политика конфиденциальности" s="Что хранится, где и как удалить" />
        <Row to="settings/rules" t="Правила использования" s="Здоровье, возраст, ответственность" />
        <Row to="settings/about" t="Источники" s="Книги и исследования за программами" />
      </div>
      <p className="note">NewLife не заменяет врача и тренера. При острой боли остановись.</p>
      <p className="note">Версия {__APP_VERSION__}, до релиза</p>
    </Screen>
  );
}

function LegalPage({ id }: { id: 'privacy' | 'rules' }) {
  const l = LEGAL[id];
  return (
    <Page>
      <h1>{l.title}</h1>
      <p className="lead">{l.intro}</p>
      {l.parts.map(([t, list]) => (
        <section className="legal" key={t}><h2>{t}</h2>{list.map((p) => <p key={p}>{p}</p>)}</section>
      ))}
      <p className="note">Обновлено {LEGAL_DATE}.</p>
      <a className="link wrap" href={`#/settings/${id === 'privacy' ? 'rules' : 'privacy'}`}>{id === 'privacy' ? 'Правила использования' : 'Политика конфиденциальности'}</a>
    </Page>
  );
}

function AboutPage() {
  return (
    <Page>
      <h1>Источники</h1>
      <p className="lead">На эти книги и исследования опираются программы, рост нагрузки и ответы. Их авторы в NewLife не участвуют, программы не составляли и не одобряли.</p>
      {Object.entries(SOURCES).filter(([, x]) => x.url).map(([id, x]) => (
        <section className="legal" key={id}><h2>{x.title}</h2><p>{x.text}</p><a className="source" href={x.url} target="_blank" rel="noreferrer">Открыть источник</a></section>
      ))}
      <p className="note">Источники карточек о жизни указаны в самих карточках.</p>
    </Page>
  );
}

/** Дни в новой базе: отмечаем все удобные, программа сама возьмёт нужное число с ровным отдыхом. */
function BazaPlan() {
  const { plan, brain, active, workouts } = useStore();
  const p = brain!.client.profile!;
  const [days, setDays] = useState(p.days);
  const [time, setTime] = useState(plan!.time);
  const [bad, setBad] = useState('');
  const save = () => {
    const same = [...days].sort().join() === [...p.days].sort().join();
    if (same) { setState({ plan: { ...plan!, time } }); back('settings'); return; }
    const r = saveAnswers(brain!, { ...answersOf(p), days: [...days].sort() }, isCareful(p), Date.now());
    const [error] = Object.values(r.errors);
    if (error) { setBad(error); return; }
    const next = syncPlan({ ...plan!, time }, r.brain.client, workouts);
    setState((s) => ({ brain: r.brain, plan: next, peak: s.peak && next && { ...s.peak, days: next.days } }));
    if (next) back('settings'); else go('', true);
  };
  return (
    <Page>
      <h1>Дни и время</h1>
      <p className="mu">Отметь все удобные дни. Сейчас из них заняты: {[...plan!.days].sort().map((d) => WEEKDAYS[d]).join(', ')}.</p>
      <DayPicker days={days} onChange={setDays} />
      <TimeAndReminders time={time} setTime={setTime} plan={{ ...plan!, time }} ok />
      {bad && <p className="note" role="alert">{bad}</p>}
      {active && <p className="note">Дни можно поменять после начатой тренировки.</p>}
      <div className="bottom"><button type="button" className="btn" disabled={days.length < 2 || !!active} onClick={save}>{days.length < 2 ? 'Нужно хотя бы 2 дня' : 'Сохранить'}</button></div>
    </Page>
  );
}

function PlanPage() {
  const { plan } = useStore();
  if (!plan) return <Page><p className="lead">Сначала подбери программу.</p></Page>;
  return isBaza(plan.programId) ? <BazaPlan /> : <OldPlan plan={plan} />;
}

function TimeAndReminders({ time, setTime, plan, ok }: { time: string; setTime: (t: string) => void; plan: Plan; ok: boolean }) {
  const { reminders } = useStore();
  const [denied, setDenied] = useState(false);
  return (
    <>
      <label className="field">Время<input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} /></label>
      {native ? (
        <>
          <label className="check"><input type="checkbox" checked={reminders} onChange={async (e) => {
            const on = e.target.checked && (await askReminders());
            setDenied(e.target.checked && !on);
            setState({ reminders: on });
          }} /><span>Напоминать за 30 минут до тренировки</span></label>
          {denied && <p className="note" role="status">Телефон не разрешил уведомления. Включи их для NewLife в настройках телефона.</p>}
        </>
      ) : <><button type="button" className="btn second" disabled={!ok} onClick={() => void saveFile('newlife-trenirovki.ics', calendarFile(plan), 'text/calendar')}>
        <Icon n="clock" s={20} />Напоминания в календарь телефона
      </button>
      <p className="note">Календарь напомнит за 30 минут до тренировки. Если поменяешь дни, удали старые события и добавь новые.</p></>}
    </>
  );
}

function OldPlan({ plan }: { plan: Plan }) {
  const [days, setDays] = useState(plan.days);
  const [time, setTime] = useState(plan.time);
  const p = program(plan.programId);
  // Число дней внутри программы не меняем: по нему считаются недели и блины.
  const need = plan.days.length;
  const ok = days.length === need;
  const save = () => { setState({ plan: { ...plan, days: [...days].sort(), time } }); back('settings'); };
  return (
    <Page>
      <h1>Дни и время</h1>
      <p className="mu">{p.title}: {need} {plural(need, 'тренировка', 'тренировки', 'тренировок')} в неделю.</p>
      <DayPicker days={days} onChange={setDays} />
      <TimeAndReminders time={time} setTime={setTime} plan={{ ...plan, days, time }} ok={ok} />
      <div className="bottom"><button type="button" className="btn" disabled={!ok} onClick={save}>{ok ? 'Сохранить' : `Нужно ${need} ${plural(need, 'день', 'дня', 'дней')}`}</button></div>
    </Page>
  );
}

function InstallPage() {
  const prompt = useInstallPrompt();
  const [copied, setCopied] = useState(false);
  const ios = isIOS();
  const steps = ios ? IOS_STEPS : ANDROID_STEPS;
  const address = location.href.split('#')[0];
  return (
    <Page>
      <h1>Поставь на телефон</h1>
      {isStandalone() ? <p className="lead">Уже установлено.</p> : (
        <>
          {prompt ? <><p className="lead">Одно нажатие, и NewLife появится среди приложений.</p><button type="button" className="btn" onClick={prompt}>Установить</button></> : (
            <ol className="install">{steps.map(([pic, t, more]) => <li key={t}><InstallPic pic={pic} /><p><b>{t}</b>{more && <small>{more}</small>}</p></li>)}</ol>
          )}
          <section className="card col">
            <h2>Ссылка открылась в Telegram или Instagram?</h2>
            <p className="mu">Оттуда приложение не ставится. Скопируй адрес и открой его в {ios ? 'Safari' : 'Chrome'}.</p>
            <button type="button" className="btn second" onClick={() => { navigator.clipboard?.writeText(address).then(() => setCopied(true), () => {}); }}>{copied ? 'Скопировано' : 'Скопировать адрес'}</button>
            <p className="address">{address}</p>
          </section>
          {ios && <p className="note">Поставь до первой тренировки: у значка на экране своя память, записи из Safari туда не перейдут. Перенести их можно через копию в разделе «Мои данные».</p>}
        </>
      )}
    </Page>
  );
}

const NOT_COPY = 'Этот файл не похож на копию NewLife. Ничего не изменили.';
function DataPage() {
  const { profile } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [ask, setAsk] = useState<'wipe' | { text: string } | null>(null);
  const load = (text: string) => {
    const s = parseState(text);
    if (!s) { setMsg(NOT_COPY); return; }
    setState(s);
    go('', true);
  };
  return (
    <Page>
      <h1>Мои данные</h1>
      <p className="mu">Профиль и тренировки хранятся только на этом телефоне. Если удалить приложение или очистить браузер, они пропадут, поэтому иногда сохраняй копию. Записи голоса в копию не входят.</p>
      {profile && <button type="button" className="btn" onClick={() => void saveCopy().then((ok) => setMsg(ok ? 'Копия сохранена.' : 'Копию не сохранили.'))}>Сохранить копию</button>}
      {isIOS() && !isStandalone() && <section className="alert"><Icon n="warn" /><p>Safari может стереть записи сайта, если не открывать его неделю. Поставь NewLife на экран «Домой»: там записи так не удаляются. <a className="link" href="#/settings/install">Как поставить</a></p></section>}
      {profile && <a className="btn second" href="#/answers/restart">Начать начисто</a>}
      <button type="button" className="btn second" onClick={() => file.current?.click()}>Загрузить копию</button>
      <input ref={file} type="file" accept=".json,application/json" hidden data-testid="import" onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        // Память браузера для сайта около 5 МБ: файл больше точно не наша копия, а телефон на нём зависнет.
        const text = f.size > 10_000_000 ? '' : await f.text().catch(() => '');
        if (!text) { setMsg(NOT_COPY); return; }
        if (profile) setAsk({ text }); else load(text);
      }} />
      <p role="status" className="note">{msg}</p>
      {profile && <button type="button" className="btn-text danger" onClick={() => setAsk('wipe')}>Удалить все данные</button>}
      {ask && (
        <Sheet title="Подтверждение" onClose={() => setAsk(null)}>
          <h2>{ask === 'wipe' ? 'Удалить все данные?' : 'Заменить данные копией?'}</h2>
          <p className="mu">{ask === 'wipe' ? 'Профиль, программа и все тренировки исчезнут. Вернуть их можно только из копии.' : 'Всё, что сейчас на телефоне, заменит содержимое файла.'}</p>
          <button type="button" className="btn" onClick={() => { const x = ask; setAsk(null); if (x === 'wipe') { wipe(); void dropVoice(); void forgetFiles(); go('', true); } else load(x.text); }}>{ask === 'wipe' ? 'Удалить' : 'Заменить'}</button>
          <button type="button" className="btn second" onClick={() => setAsk(null)}>Отмена</button>
        </Sheet>
      )}
    </Page>
  );
}
