import { useCallback, useEffect, useRef, useState } from 'react';
import Ask from './components/Ask.jsx';
import Bar from './components/Bar.jsx';
import Hearing from './components/Hearing.jsx';
import Project from './components/Project.jsx';
import Results from './components/Results.jsx';
import Stage from './components/Stage.jsx';
import { BLOCKS_PER_SECOND, blocks, decode, record } from './audio.js';
import { instruments, sampleUrl } from './instruments.js';
import { recognise } from './recognizer/index.js';
import { askServer } from './services/server.js';
import { languages, texts } from './texts.js';

const FIRST = instruments.find(({ id }) => id === 'quena');

function firstLanguage() {
  const asked = new URLSearchParams(window.location.search).get('lang') || localStorage.getItem('lang') || navigator.language;
  const code = asked.slice(0, 2).toLowerCase();
  return code in languages ? code : 'en';
}

export default function App() {
  const [lang, setLang] = useState(firstLanguage);
  const [model, setModel] = useState('cnn');
  const [state, setState] = useState({ step: 'ask' });
  const [heard, setHeard] = useState(null); // What the last sound looked like, and whose example it was.
  const [playing, setPlaying] = useState(false);
  const player = useRef(null);
  const stage = useRef(null);
  const sound = useRef({ start: 0, levels: [] });
  const turn = useRef(0);
  const t = texts[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    document.title = t.title;
    localStorage.setItem('lang', lang);
  }, [lang, t]);

  // The pictures further down need a sound from the start: the example of the quena, without playing it.
  useEffect(() => {
    decode(sampleUrl(FIRST)).then(({ signal }) => recognise(signal))
      .then(({ picture, filters }) => setHeard((now) => now ?? { picture, filters, example: FIRST }))
      .catch(() => {});
  }, []);

  const listen = useCallback(async (source, { example, autoplay = true, using = model } = {}) => {
    const mine = ++turn.current;
    const url = typeof source === 'string' ? source : URL.createObjectURL(source);
    player.current.src = url;
    if (autoplay) player.current.play().catch(() => {});
    setState({ step: 'think', example });
    try {
      const { signal, start } = await decode(source);
      const levels = blocks(signal);
      const { probabilities, picture, filters } = await recognise(signal);
      const answer = using === 'cnn' ? [...probabilities] : await askServer(source, using);
      if (mine !== turn.current) return;
      const loudest = Math.max(...levels);
      sound.current = { start, levels: levels.map((level) => level / loudest) };
      setHeard({ picture, filters, example });
      setState({ step: 'answer', probabilities: answer, example, source });
    } catch (error) {
      if (mine !== turn.current) return;
      player.current.pause();
      setState({ step: 'error', problem: error.message in t.errors ? error.message : 'other' });
    }
  }, [model, t]);

  const pick = (instrument) => {
    if (instrument.sample) return listen(sampleUrl(instrument), { example: instrument, using: 'cnn' });
    turn.current++;
    player.current.pause();
    return setState({ step: 'about', example: instrument });
  };

  const useMicrophone = async () => {
    const mine = ++turn.current;
    player.current.pause();
    setState({ step: 'record', left: 4 });
    try {
      const blob = await record(4, (bands, left) => {
        if (mine !== turn.current) return;
        bands.forEach((level, i) => stage.current?.style.setProperty(`--band-${i}`, level));
        setState((now) => (Math.ceil(now.left) === Math.ceil(left) ? now : { step: 'record', left }));
      });
      if (mine === turn.current) listen(blob, { autoplay: false });
    } catch {
      if (mine === turn.current) setState({ step: 'error', problem: 'microphone' });
    }
  };

  // While the sound plays, the winner moves with it and a line crosses the spectrogram.
  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    const follow = () => {
      const { start, levels } = sound.current;
      const time = player.current.currentTime - start;
      document.documentElement.style.setProperty('--level', levels[Math.floor(time * BLOCKS_PER_SECOND)] ?? 0);
      document.documentElement.style.setProperty('--time', time / 4.096);
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.style.setProperty('--level', 0);
    };
  }, [playing]);

  const drop = (event) => {
    event.preventDefault();
    const [file] = event.dataTransfer.files;
    if (file) listen(file);
  };

  return (
    <>
      <a className="skip" href="#hearing">{t.skip}</a>
      <div className="hero" onDragOver={(event) => event.preventDefault()} onDrop={drop}>
        <Bar t={t} lang={lang} onLanguage={setLang} />
        <main>
          <Ask
            t={t} lang={lang} state={state} playing={playing} model={model}
            onModel={(next) => { setModel(next); if (state.source instanceof Blob) listen(state.source, { using: next, autoplay: false }); }}
            onFile={listen} onRecord={useMicrophone}
            onPlay={() => (playing ? player.current.pause() : player.current.play())}
          />
          <Stage ref={stage} t={t} lang={lang} state={state} playing={playing} onPick={pick} />
        </main>
      </div>
      <Hearing t={t} lang={lang} heard={heard} playing={playing} />
      <Results t={t} />
      <Project t={t} lang={lang} />
      <audio ref={player} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </>
  );
}
