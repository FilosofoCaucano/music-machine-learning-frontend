export default function Bar({ t, onLanguage }) {
  return (
    <header className="bar">
      <a className="brand" href="./">
        <img src="favicon.png" alt="" width="40" height="40" />
        <span>Kupkwa</span>
      </a>
      <nav>
        {Object.entries(t.nav).map(([id, label]) => <a key={id} className="wide" href={`#${id}`}>{label}</a>)}
        <button type="button" className="toggle" lang={t.other.lang} onClick={onLanguage}>{t.other.label}</button>
      </nav>
    </header>
  );
}
