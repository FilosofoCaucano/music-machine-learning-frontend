import { instruments } from '../instruments.js';

export default function Project({ t, lang }) {
  const { project } = t;
  return (
    <footer className="project" id="project">
      <div className="wrap">
        <div>
          <h2>{project.title}</h2>
          {project.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="links">{project.links.map(([label, url]) => <a key={url} href={url}>{label}</a>)}</p>
        </div>
        <div className="credits">
          <h3>{project.credits}</h3>
          <ul>
            {instruments.filter(({ sample }) => sample).map(({ id, sample, ...words }) => (
              <li key={id}>{words[lang].name}: <a href={sample.url}>{sample.author}</a>, <span className="licence">{t.licences[sample.licence] ?? sample.licence}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
