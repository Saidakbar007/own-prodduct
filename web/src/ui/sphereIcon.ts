import type { IconName } from './icons';

/** Иконка по корню слова, чтобы переименованная сфера не осталась без неё. */
const RULES: [RegExp, IconName][] = [
  [/фитнес|тело/i, 'gym'], [/характер|смысл/i, 'compass'], [/энерг|стресс/i, 'bolt'], [/разум|псих|мысл|эмоц/i, 'mind'], [/знан|уч[её]б|обуч/i, 'know'],
  [/карьер|навык|работ|бизнес/i, 'work'], [/характер|привыч|дисципл/i, 'star'], [/социал|общен/i, 'people'], [/финанс|деньг/i, 'coin'],
  [/отношен|семь|любов/i, 'heart'], [/вниман|фокус|цифр/i, 'phone'], [/ценност|дух|смысл/i, 'compass'], [/пита|еда/i, 'food'], [/сон|восстан/i, 'sleep'],
  [/здоров/i, 'shield'],
];
export const sphereIcon = (name: string): IconName => RULES.find(([r]) => r.test(name))?.[1] ?? 'star';
