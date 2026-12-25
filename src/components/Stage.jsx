import { FAMILIES, instruments } from '../instruments.js';

/** Twelve plinths: the network raises each one as much as it believes in its instrument. */
export default function Stage({ ref, t, lang, state, playing, onPick }) {
  const { step, probabilities, example } = state;
  const best = probabilities ? probabilities.indexOf(Math.max(...probabilities)) : -1;
  return (
    <section className={`stage is-${step} ${playing ? 'playing' : ''}`} ref={ref} aria-label={t.stage}>
      <div className="mountains" aria-hidden="true" />
      <div className="row wrap">
        {FAMILIES.map((family) => (
          <div key={family} className={`family ${family}`} role="group" aria-label={t.families[family]}>
            <ul>
              {instruments.map((instrument, i) => {
                if (instrument.family !== family) return null;
                const p = probabilities?.[i] ?? 0;
                const { name } = instrument[lang];
                return (
                  <li key={instrument.id} className={`${i === best ? 'best' : ''} ${instrument === example ? 'example' : ''}`}>
                    <button type="button" onClick={() => onPick(instrument)} aria-label={instrument.sample ? t.listen(name) : t.read(name)}>
                      <img src={`instruments/${instrument.id}.webp`} alt="" className={instrument.id} />
                      <span className="plinth" style={{ '--p': p, '--band': `var(--band-${i}, 0)` }}>
                        {p >= 0.01 && <b>{Math.round(p * 100)}</b>}
                      </span>
                      <span className="name">{name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="family-name">{t.families[family]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
