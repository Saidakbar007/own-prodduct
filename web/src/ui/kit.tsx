import { useEffect, useRef, type ReactNode } from 'react';
import type { Card } from '../content/kb';
import { Photo } from './Photo';
import { Icon, type IconName } from './icons';
import { back, go } from './router';

export function Tabs({ active }: { active: 'today' | 'prog' | 'know' }) {
  const items = [['today', 'Сегодня', ''], ['know', 'Сферы', 'know'], ['prog', 'Прогресс', 'progress']] as const;
  return (
    <nav className="tabs" aria-label="Разделы">
      {items.map(([k, t, path]) => (
        <a key={k} href={`#/${path}`} aria-current={k === active ? 'page' : undefined}><Icon n={k} s={24} />{t}</a>
      ))}
    </nav>
  );
}

export function Screen({ children, tabs, className = '' }: { children: ReactNode; tabs?: 'today' | 'prog' | 'know'; className?: string }) {
  return (
    <>
      <main className={`screen ${tabs ? 'with-tabs' : ''} ${className}`}>{children}</main>
      {tabs && <Tabs active={tabs} />}
    </>
  );
}

export function TopBar({ onBack, right, children }: { onBack?: () => void; right?: ReactNode; children?: ReactNode }) {
  return (
    <div className="topbar">
      <button type="button" className="ib" aria-label="Назад" onClick={onBack ?? (() => back())}><Icon n="back" /></button>
      <div className="topbar-mid">{children}</div>
      {right}
    </div>
  );
}

export function Steps({ n, of }: { n: number; of: number }) {
  return (
    <div className="steps" role="img" aria-label={`Шаг ${n} из ${of}`}>
      {Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}
    </div>
  );
}

export function Learn({ icon, title, sub, to }: { icon: IconName; title: string; sub: string; to: string }) {
  return (
    <a className="learn" href={`#/${to}`}>
      <Icon n={icon} s={26} /><span><small>{sub}</small><b>{title}</b></span><Icon n="next" s={20} />
    </a>
  );
}

export function Option({ on, onClick, icon, photo, title, sub }: { on: boolean; onClick: () => void; icon?: IconName; photo?: string; title: string; sub?: string }) {
  return (
    <button type="button" className="option" aria-pressed={on} onClick={onClick}>
      {photo && <span className="deed-photo"><Photo name={photo} size="tile" /></span>}
      {icon && <span className="option-ic"><Icon n={icon} s={28} /></span>}
      <span className="option-tx"><b>{title}</b>{sub && <small>{sub}</small>}</span>
    </button>
  );
}

export function Seg<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="seg">
      <legend>{label}</legend>
      <div>{options.map(([v, t]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}</div>
    </fieldset>
  );
}

/** Нижняя панель. Родной dialog сам держит фокус и закрывается кнопкой «Назад» на Android. */
export function Sheet({ title, onClose, children, dismissible = true }: {
  title: string; onClose: () => void; children: ReactNode; dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    // Браузер сам встаёт в первое поле, и на телефоне выскакивает клавиатура. Её откроет человек, когда нажмёт.
    if (document.activeElement?.matches('input:not([type=checkbox]), textarea')) ref.current?.focus();
  }, []);
  return (
    <dialog ref={ref} tabIndex={-1} className="sheet" aria-label={title}
      onCancel={(e) => { e.preventDefault(); if (dismissible) onClose(); }}
      onClick={(e) => { if (dismissible && e.target === ref.current) onClose(); }}>
      <div className="sheet-in">{children}</div>
    </dialog>
  );
}

export function Stepper({ label, value, step, min = 0, max = 999, onChange }: {
  label: string; value: number; step: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 100) / 100)));
  return (
    <div className="stepper">
      <span>{label}</span>
      <div>
        <button type="button" className="ib" aria-label={`${label}: меньше`} onClick={() => set(value - step)}><Icon n="minus" s={20} /></button>
        <NumberField label={label} value={value} onChange={set} />
        <button type="button" className="ib" aria-label={`${label}: больше`} onClick={() => set(value + step)}><Icon n="plus" s={20} /></button>
      </div>
    </div>
  );
}

export function NumberField({ label, value, onChange, placeholder }: {
  label: string; value: number | null; onChange: (v: number) => void; placeholder?: string;
}) {
  const shown = value === null ? '' : value >= 10_000 ? value.toLocaleString('ru-RU') : String(value).replace('.', ',');
  const commit = (el: HTMLInputElement) => {
    const v = Number(el.value.replace(/\s/g, '').replace(',', '.'));
    if (el.value.trim() && Number.isFinite(v) && v >= 0) onChange(v);
    else el.value = shown;
  };
  // key: когда число меняют кнопками, поле пересоздаётся с новым значением.
  return (
    <input key={shown} className="num-input" inputMode="decimal" enterKeyHint="done" autoComplete="off" aria-label={label}
      defaultValue={shown} placeholder={placeholder}
      onFocus={(e) => e.target.select()} onBlur={(e) => commit(e.target)}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
  );
}

const REVIEWER: Record<string, string> = { trainer: 'тренера', doctor: 'врача', psychologist: 'психолога', finance: 'специалиста по финансам' };
export function DraftBadge({ card }: { card: Card }) {
  if (!card.expert_review_required || card.status !== 'draft') return null;
  return <span className="draft">Черновик: ждёт проверки {REVIEWER[card.reviewer ?? ''] ?? 'специалиста'}</span>;
}

export function CardRow({ card, thumb }: { card: Card; thumb?: ReactNode }) {
  return (
    <button type="button" className="row-link" onClick={() => go(`card/${card.id}`)}>
      {thumb}<span>{card.title}</span><Icon n="next" s={18} />
    </button>
  );
}
