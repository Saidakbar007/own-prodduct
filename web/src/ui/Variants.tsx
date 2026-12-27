import { NO_VARIANT } from '../content/baza';
import type { ExerciseCard } from '../content/kb';

/** Вариант легче и тяжелее. Где его нет, как у тренажёров, строку не показываем: там меняют вес. */
export const Variants = ({ c }: { c: ExerciseCard }) => (
  <>
    {c.easier !== NO_VARIANT && <><dt>Легче</dt><dd>{c.easier}</dd></>}
    {c.harder !== NO_VARIANT && <><dt>Тяжелее</dt><dd>{c.harder}</dd></>}
  </>
);
