/** К каким карточкам есть живой помощник. Слова повторяют карточку, это проверяет тест. */
export const PHRASE = new Set(['stress-exam', 'emo-thought-is-thought', 'career-feedback', 'social-liking', 'social-reach', 'social-questions', 'couple-good-news', 'couple-soft-start']);
/** Эти фразы можно отправить, поэтому есть кнопка «Скопировать». */
export const SEND = new Set(['career-feedback', 'social-liking', 'social-reach']);
export const PARTS: Record<string, readonly string[]> = {
  'stress-switch-off': ['Запиши три дела на завтра', 'Закрой ноутбук', 'Скажи: «На сегодня всё»'],
  'stress-too-much': ['Выпиши всё', 'Выбери одно, где можешь что-то сделать', 'Назначь время первого шага'],
  'emo-check-thought': ['Какие есть доказательства?', 'Что ещё может быть?', 'Что бы я сказал другу?', 'Запиши более точную мысль'],
  'study-test': ['Прочитай страницу', 'Закрой её и выпиши всё, что помнишь', 'Открой и допиши другим цветом'],
  'career-interview': ['Что было', 'Что сделал ты', 'Что вышло'],
  'career-search': ['5 откликов', '1 разговор', '1 улучшение резюме'],
  'couple-apology': ['Что именно сделал', 'Что был неправ', 'Как исправишь'],
};
export const PILES = { id: 'money-track', list: ['Нужно', 'Хочу', 'Не помню зачем'] };
export const STAIRS = { id: 'emo-fear-steps', steps: 5 };
/** Девять задач трёх тем: место каждой после перемешивания. */
export const MIX = { id: 'study-mix', order: [0, 4, 7, 1, 3, 8, 2, 5, 6] };

export const phraseOf = (text: string) => /«([^»]+)»/.exec(text)?.[1] ?? null;
