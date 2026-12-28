import type { SphereId } from '../../domain/spheres/types';
import type { IconName } from '../../ui/icons';

export interface Tool { to: string; name: string; icon: IconName }
/** Тренажёры. Ключ стоит в поле tool у методов. */
export const TOOLS: Record<string, Tool> = {
  exam: { to: 'exam', name: 'Экзамен сегодня', icon: 'play' },
  cushion: { to: 'tool/cushion', name: 'Запас жизни', icon: 'coin' },
  minute: { to: 'speak/minute', name: 'Минута', icon: 'people' },
  interview: { to: 'speak/interview', name: 'Собеседование', icon: 'work' },
  lightsout: { to: 'evening', name: 'Отбой', icon: 'sleep' },
  breath: { to: 'tool/breath', name: 'Дыхание', icon: 'sleep' },
  word: { to: 'word', name: 'Слово', icon: 'compass' },
};
export const SPHERE_TOOL: Record<SphereId, string> = { study: 'exam', money: 'cushion', talk: 'minute', career: 'interview', calm: 'lightsout', character: 'word' };
/** Методы про ссоры и давление: рядом всегда стоит помощь тем, кого обижают. */
export const HARD_TALK = new Set(['talk-first-half', 'talk-i-want', 'talk-critic', 'talk-sorry', 'talk-fact', 'talk-expect', 'talk-no']);
