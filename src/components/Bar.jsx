import { languages } from '../texts.js';

export default function Bar({ t, lang, onLanguage }) {
  return (
    <header className="bar">
      <a className="brand" href="./">
        <img src="favicon.png" alt="" width="40" height="40" />
        <span>Kupkwa</span>
      </a>
      <nav>
        {Object.entries(t.nav).map(([id, label]) => <a key={id} className="wide" href={`#${id}`}>{label}</a>)}
        <span className="langs">
          {Object.entries(languages).map(([code, name]) => (
            <button key={code} type="button" lang={code} title={name} aria-label={name} aria-pressed={code === lang} onClick={() => onLanguage(code)}>{code.toUpperCase()}</button>
          ))}
        </span>
      </nav>
    </header>
  );
}
