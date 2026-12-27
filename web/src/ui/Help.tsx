import { DANGER_TEXT, isCrisis, isDanger } from '../content/danger';
import { card } from '../content/kb';
import { Icon } from './icons';
import { Calls } from './Phones';

/** Помощь по словам человека: звонок виден сразу, без лишних нажатий. Сам текст никуда не записываем. */
export function Help({ text, link = false }: { text: string; link?: boolean }) {
  const crisis = isCrisis(text), body = isDanger(text);
  const c = card('emo-crisis');
  return (
    <div role="status" className="help">
      {crisis && c?.type === 'knowledge' && (
        <section className="col">
          <div className="alert"><Icon n="warn" /><p>{c.why} {c.action}</p></div>
          <Calls list={['112', '103']} />
          {link && <a className="learn" href="#/card/emo-crisis"><Icon n="know" s={26} /><span><small>Помощь и что сказать близким</small><b>{c.title}</b></span><Icon n="next" s={20} /></a>}
        </section>
      )}
      {body && <section className="col"><div className="alert"><Icon n="warn" /><p>{DANGER_TEXT}</p></div>{!crisis && <Calls list={['103', '112']} />}</section>}
    </div>
  );
}
