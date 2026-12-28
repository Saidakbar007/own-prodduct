import { Component, type ReactNode } from 'react';
import { saveCopy } from './files';

/** Если экран сломался, человек не должен потерять записи и увидеть пустоту. */
export class Boundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="screen">
        <h1>Экран не открылся</h1>
        <p className="lead">Твои записи на месте. Вернись на главный экран. Если не поможет, сохрани копию данных и обнови приложение.</p>
        <button type="button" className="btn" onClick={() => { location.hash = '/'; location.reload(); }}>На главный экран</button>
        <button type="button" className="btn second" onClick={() => void saveCopy()}>Сохранить копию</button>
        <button type="button" className="btn-text" onClick={() => { location.hash = '/settings/data'; location.reload(); }}>Загрузить другую копию или удалить данные</button>
      </main>
    );
  }
}
