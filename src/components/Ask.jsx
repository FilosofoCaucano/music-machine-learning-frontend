import { useEffect, useRef } from 'react';
import { instruments } from '../instruments.js';
import { SERVER } from '../services/server.js';

/** The question at the top of the page, which turns into its answer. */
export default function Ask({ t, lang, state, playing, model, onModel, onFile, onRecord, onPlay }) {
  const input = useRef(null);
  const words = useRef(null);
  const { step, example, probabilities } = state;
  const order = probabilities && probabilities.map((_, i) => i).sort((a, b) => probabilities[b] - probabilities[a]);
  const winner = order && instruments[order[0]];
  const asked = step === 'answer' || step === 'about';

  // On a phone, the instrument that was tapped can be far below its answer.
  useEffect(() => {
    if (asked && words.current.getBoundingClientRect().top < 0) words.current.scrollIntoView();
  }, [asked, state]);

  const headline = {
    record: () => t.recording(state.left),
    think: () => t.thinking,
    answer: () => `${t.answer(winner[lang], probabilities[order[0]] >= 0.6)}.`,
    about: () => example[lang].name,
  }[step]?.();

  return (
    <section className="ask wrap">
      <div className="words" ref={words}>
        <h1 className={headline ? 'asked' : ''}>{t.question}</h1>
        <div role="status">
          {headline && <p className="answer">{headline}</p>}
          {step === 'answer' && <p className="certainty">{t.certainty(probabilities[order[0]], probabilities[order[1]], instruments[order[1]][lang].name)}</p>}
          {step === 'error' && <p className="problem">{t.errors[state.problem]}</p>}
        </div>
        {(step === 'ask' || step === 'error') && <p className="lede">{t.lede}</p>}
        <div className="actions">
          {step === 'answer' && <button type="button" className="btn sky" onClick={onPlay}>{playing ? t.pause : t.play}</button>}
          <button type="button" className="btn sun" onClick={() => input.current.click()} disabled={step === 'record'}>{t.choose}</button>
          <button type="button" className="btn sky" onClick={onRecord} disabled={step === 'record'}>{t.record}</button>
          <input
            ref={input} type="file" accept="audio/*" hidden
            onChange={({ target }) => { if (target.files[0]) onFile(target.files[0]); target.value = ''; }}
          />
          {!asked && model === 'cnn' && <p className="privacy">{t.privacy}</p>}
        </div>
        {SERVER && (
          <label className="model">{t.model}
            <select value={model} onChange={({ target }) => onModel(target.value)}>
              {Object.entries(t.models).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      {asked && <About t={t} lang={lang} instrument={example ?? winner} winner={winner} example={example} />}
    </section>
  );
}

function About({ t, lang, instrument, winner, example }) {
  const { sample } = instrument;
  return (
    <aside className="about">
      <img src={`instruments/${instrument.id}.webp`} alt="" />
      <div>
        {winner && example && winner !== example && <p className="mistake">{t.mistake(example[lang])}</p>}
        <p>{instrument[lang].about}</p>
        {!winner && <p>{t.noSample}</p>}
        {winner && example && (
          <p className="credit">{t.credit} <a href={sample.url}>{sample.author}</a>, <span className="licence">{t.licences[sample.licence] ?? sample.licence}</span></p>
        )}
      </div>
    </aside>
  );
}
