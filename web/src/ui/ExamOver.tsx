import { go } from './router';

/** Дата экзамена прошла: план к нему не продолжаем, спрашиваем о следующей цели. */
export const ExamOver = () => (
  <section className="card col">
    <h2>Экзамен позади. Что дальше?</h2>
    <p className="mu">Подготовка к нему закончена. Дела по учёбе вернутся, когда выберешь новую цель или дату.</p>
    <div className="pair wide"><button type="button" className="btn-s up" onClick={() => go('life/study.date')}>Новый экзамен</button><button type="button" className="btn-s ac" onClick={() => go('life/study.goal')}>Другая цель</button></div>
  </section>
);
