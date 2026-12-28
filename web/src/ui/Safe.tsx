/** Разговор не выход, когда бьют или угрожают: ссылки на помощь. */
export function Safe() {
  return (
    <section className="card col">
      <h2>Бьют, травят или угрожают?</h2>
      <p>Тут нужен не разговор, а помощь.</p>
      <div className="rows">{[['social-hurt', 'Меня бьют или заставляют'], ['social-bullying', 'Меня травят'], ['social-blackmail', 'Меня шантажируют']].map(([id, t]) => <a className="row-link" key={id} href={`#/card/${id}`}><span>{t}</span></a>)}</div>
    </section>
  );
}
