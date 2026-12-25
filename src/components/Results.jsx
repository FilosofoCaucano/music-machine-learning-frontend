// 29 recordings that are not in the dataset: ML/external_recordings.csv in the repository of the models.
const OUTSIDE = { total: 29, exact: 12, family: 11, missed: 6 };

export default function Results({ t }) {
  const { results } = t;
  const tiles = ['exact', 'family', 'missed'].flatMap((kind) => Array.from({ length: OUTSIDE[kind] }, () => kind));
  const key = results.key(OUTSIDE);
  return (
    <section className="results" id="results">
      <div className="wrap">
        <h2>{results.title}</h2>
        <div className="exam">
          <p>{results.exam}</p>
          <dl>
            {results.models.map(([name, value], i) => (
              <div key={name} className={i === 0 ? 'first' : ''}>
                <dt>{name}</dt>
                <dd><span style={{ width: `${parseInt(value, 10)}%` }}>{value}</span></dd>
              </div>
            ))}
          </dl>
          <p>{results.best}</p>
        </div>
        <div className="outside">
          <p>{results.outside(OUTSIDE)}</p>
          <div className="tiles" aria-hidden="true">{tiles.map((kind, i) => <i key={i} className={kind} />)}</div>
          <ul className="key">{key.map((label, i) => <li key={label} className={['exact', 'family', 'missed'][i]}>{label}</li>)}</ul>
          <p>{results.why}</p>
        </div>
      </div>
    </section>
  );
}
