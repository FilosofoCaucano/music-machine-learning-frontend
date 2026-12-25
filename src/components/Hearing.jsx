import { useEffect, useRef } from 'react';
import { paint } from '../draw.js';

/** What the network sees: the spectrogram and the answers of its first 32 filters. */
export default function Hearing({ t, lang, heard, playing }) {
  const { hearing } = t;
  const spectrogram = useRef(null);
  const filters = useRef(null);

  useEffect(() => {
    if (!heard) return;
    paint(spectrogram.current, heard.picture, 128);
    [...filters.current.children].forEach((canvas, i) => paint(canvas, heard.filters.subarray(i * 4096, (i + 1) * 4096), 64));
  }, [heard]);

  return (
    <section className="hearing wrap" id="hearing">
      <h2>{hearing.title}</h2>
      <p className="of">{hearing.of(heard?.example?.[lang].name)}</p>
      <ol>
        <li>
          <figure>
            <div className={`spectrogram ${playing ? 'playing' : ''}`}>
              <canvas ref={spectrogram} width="128" height="128" role="img" aria-label={hearing.spectrogram} />
            </div>
            <figcaption><span>{hearing.high}</span><span>{hearing.low}</span><span>{hearing.seconds}</span></figcaption>
          </figure>
          <Step text={hearing.picture} />
        </li>
        <li>
          <div className="filters" ref={filters} role="img" aria-label={hearing.filtersAlt}>
            {Array.from({ length: 32 }, (_, i) => <canvas key={i} width="64" height="64" />)}
          </div>
          <Step text={hearing.filters} />
        </li>
      </ol>
      <div className="decide"><Step text={hearing.numbers} /></div>
    </section>
  );
}

function Step({ text: [title, text] }) {
  return (
    <div className="step">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
