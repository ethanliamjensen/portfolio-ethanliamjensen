import { useEffect, useState } from "react";
import { ArrowLeft, Download, Languages as LangIcon } from "lucide-react";
import {
  fallbackPortfolio,
  fetchPublishedPortfolio,
  loadDraft,
  localize,
  publicUrl,
} from "../lib/portfolio";
import type { PortfolioContent } from "../lib/portfolio";
import { resolveImage } from "../lib/assets";
import { toggleLang, useLang, UI } from "../lib/i18n";

/**
 * Currículo renderizado a partir do portfolio.json.
 * Tudo que for editado no painel aparece aqui automaticamente,
 * e o idioma acompanha a chave de tradução do site.
 */
const Curriculo = () => {
  const [content, setContent] = useState<PortfolioContent>(() => loadDraft() ?? fallbackPortfolio);
  const lang = useLang();
  const t = UI[lang];

  useEffect(() => {
    let active = true;
    (async () => {
      const published = await fetchPublishedPortfolio();
      if (!active) return;
      const draft = loadDraft();
      if (draft) setContent(draft);
      else if (published) setContent(published);
    })();
    return () => {
      active = false;
    };
  }, []);

  const vp = localize(content, lang);
  const p = vp.profile;

  return (
    <div style={styles.wrapper}>
      <style>{CSS}</style>

      <div className="cv-toolbar">
        <button className="cv-btn ghost" onClick={() => (window.location.href = publicUrl("/"))}>
          <ArrowLeft size={15} /> {lang === "en" ? "Back to portfolio" : "Voltar ao portfólio"}
        </button>
        <span className="cv-toolbar-title">
          {lang === "en" ? "Résumé" : "Currículo"} — {p.name}
        </span>
        <button className="cv-btn" onClick={toggleLang} title={t.langButton}>
          <LangIcon size={15} /> {lang === "pt" ? "EN" : "PT"}
        </button>
        <button className="cv-btn" onClick={() => window.print()}>
          <Download size={15} /> {lang === "en" ? "Download PDF / Print" : "Baixar em PDF / Imprimir"}
        </button>
      </div>

      {/* PÁGINA 1 */}
      <article className="cv-sheet">
        <header className="cv-head">
          <img className="cv-avatar" src={resolveImage(p.photo)} alt={p.name} />
          <div>
            <h1 className="cv-h1">{p.name}</h1>
            <p className="cv-role">{p.role}</p>
            <div className="cv-contact">
              <span>{p.location}</span>
              <span>{p.phone}</span>
              <a href={`mailto:${p.email}`}>{p.email}</a>
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer">
                {p.linkedin.replace(/^https?:\/\//, "")}
              </a>
              <a href={p.github} target="_blank" rel="noopener noreferrer">
                {p.github.replace(/^https?:\/\//, "")}
              </a>
            </div>
          </div>
        </header>

        <section className="cv-section">
          <h2 className="cv-section-title">{lang === "en" ? "Professional Summary" : "Resumo Profissional"}</h2>
          <p>{p.summary}</p>
          <div className="cv-chips" style={{ marginTop: 8 }}>
            {vp.skillsIntro.badges.map((b, i) => (
              <span key={i} className={`cv-chip ${i < 3 ? "hi" : ""}`}>
                {b}
              </span>
            ))}
          </div>
        </section>

        {p.objective && (
          <section className="cv-section">
            <h2 className="cv-section-title">{lang === "en" ? "Objective" : "Objetivo"}</h2>
            <p>{p.objective}</p>
          </section>
        )}

        <section className="cv-section">
          <h2 className="cv-section-title">{lang === "en" ? "Technical Skills" : "Habilidades Técnicas"}</h2>
          <div className="cv-grid2">
            {vp.skills.map((s) => (
              <div key={s.id} className="cv-skill-row">
                <div className="cv-skill-label">{s.category}</div>
                <div className="cv-chips">
                  {s.technologies.map((tech, i) => (
                    <span key={i} className="cv-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="cv-foot">
          {p.name} · {p.brand} · {lang === "en" ? "Page 1 of 2" : "Página 1 de 2"}
        </footer>
      </article>

      {/* PÁGINA 2 */}
      <article className="cv-sheet cv-page-break">
        <section className="cv-section" style={{ marginTop: 0 }}>
          <h2 className="cv-section-title">{lang === "en" ? "Professional Experience" : "Experiência Profissional"}</h2>
          {vp.experiences.map((x) => (
            <div key={x.id} className="cv-job">
              <div className="cv-job-top">
                <h3 className="cv-job-role">{x.role}</h3>
                <span className="cv-job-period">{x.period}</span>
              </div>
              <div className="cv-job-company">{x.company}</div>
              <p style={{ margin: "4px 0 6px" }}>{x.description}</p>
              <div className="cv-chips">
                {x.technologies.map((tech, i) => (
                  <span key={i} className="cv-chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="cv-section">
          <h2 className="cv-section-title">{lang === "en" ? "Featured Projects" : "Projetos em Destaque"}</h2>
          <div className="cv-grid2">
            {vp.projects
              .filter((pr) => pr.featured && !pr.isPrivate)
              .map((pr) => (
                <div key={pr.id} className="cv-card">
                  <h4>{pr.title}</h4>
                  <p className="cv-muted" style={{ margin: "0 0 4px" }}>
                    {pr.description}
                  </p>
                  {pr.githubLink && (
                    <a href={pr.githubLink} target="_blank" rel="noopener noreferrer">
                      {pr.githubLink.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
              ))}
          </div>
        </section>

        <section className="cv-section">
          <h2 className="cv-section-title">{lang === "en" ? "Education" : "Formação Acadêmica"}</h2>
          {vp.education.map((e) => (
            <p key={e.id}>
              <strong>{e.title}</strong> — {e.place}
            </p>
          ))}
        </section>

        {vp.courses.length > 0 && (
          <section className="cv-section">
            <h2 className="cv-section-title">{lang === "en" ? "Courses and Certifications" : "Cursos e Certificações"}</h2>
            <ul>
              {vp.courses.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="cv-section">
          <h2 className="cv-section-title">{lang === "en" ? "Languages" : "Idiomas"}</h2>
          {vp.languages.map((l) => (
            <p key={l.id}>
              <strong>{l.label}</strong> — {l.level}
              {l.detail ? `: ${l.detail}` : ""}
            </p>
          ))}
        </section>

        <footer className="cv-foot">
          {p.name} · {p.phone} · {p.email} · {lang === "en" ? "Page 2 of 2" : "Página 2 de 2"}
        </footer>
      </article>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    minHeight: "100vh",
    background: "#e7eef6",
    color: "#0b1b2b",
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
  },
};

const CSS = `
:root { --php:#4F5B93; --php-light:#777BB4; --navy:#042B59; --teal:#00B4AB; --line:#d9e6f2; --soft:#f4f9ff; --muted:#4b5c6b; }
* { box-sizing: border-box; }
.cv-toolbar { position:sticky; top:0; z-index:20; display:flex; gap:10px; justify-content:center; align-items:center; flex-wrap:wrap; padding:12px; background:rgba(4,43,89,.94); color:#fff; }
.cv-toolbar-title { font-size:13px; opacity:.85; }
.cv-btn { border:0; cursor:pointer; font-weight:700; font-size:13px; padding:9px 16px; border-radius:999px; text-decoration:none; display:inline-flex; align-items:center; gap:6px; background:linear-gradient(135deg,var(--php-light),var(--php)); color:#fff; }
.cv-btn.ghost { background:rgba(255,255,255,.14); }
.cv-sheet { position:relative; width:210mm; min-height:297mm; margin:12mm auto; padding:14mm 14mm 12mm; background:#fff; box-shadow:0 12px 30px rgba(4,43,89,.16); overflow:hidden; }
.cv-sheet::before { content:""; position:absolute; inset:0 0 auto 0; height:6px; background:linear-gradient(90deg,var(--php-light),var(--php),var(--navy)); }
.cv-page-break { page-break-before: always; }
.cv-head { display:flex; gap:18px; align-items:center; border-bottom:1px solid var(--line); padding-bottom:14px; }
.cv-avatar { width:92px; height:92px; border-radius:50%; object-fit:cover; border:3px solid var(--php-light); flex:none; }
.cv-h1 { margin:0; font-size:26px; font-weight:900; letter-spacing:-.02em; }
.cv-role { margin:6px 0 8px; font-size:13px; font-weight:700; color:var(--php); }
.cv-contact { display:flex; flex-wrap:wrap; gap:6px 14px; font-size:11.5px; color:var(--muted); }
.cv-contact a { color:var(--muted); text-decoration:none; }
.cv-section { margin-top:16px; }
.cv-section-title { color:var(--php); font-size:11.5px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; margin:0 0 10px; }
.cv-section-title::after { content:""; display:block; width:46px; height:2px; margin-top:6px; border-radius:999px; background:linear-gradient(90deg,var(--php-light),transparent); }
.cv-section p, .cv-section li { font-size:11.8px; line-height:1.55; color:#0b1b2b; }
.cv-muted { color:var(--muted); }
.cv-chips { display:flex; flex-wrap:wrap; gap:6px; }
.cv-chip { font-size:10.5px; font-weight:600; padding:4px 9px; border-radius:999px; background:var(--soft); border:1px solid var(--line); color:var(--navy); }
.cv-chip.hi { background:linear-gradient(135deg,var(--php-light),var(--php)); color:#fff; border-color:transparent; }
.cv-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:12px 20px; }
.cv-skill-row { margin-bottom:9px; }
.cv-skill-label { font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; color:var(--navy); margin-bottom:5px; }
.cv-job { padding:10px 0; border-bottom:1px dashed var(--line); }
.cv-job:last-child { border-bottom:0; }
.cv-job-top { display:flex; justify-content:space-between; gap:12px; align-items:baseline; }
.cv-job-role { font-size:13px; font-weight:800; margin:0; }
.cv-job-period { font-size:10.5px; font-weight:700; color:var(--teal); white-space:nowrap; }
.cv-job-company { font-size:11px; font-weight:700; color:var(--php); margin:2px 0 6px; text-transform:uppercase; letter-spacing:.05em; }
.cv-card { border:1px solid var(--line); border-radius:12px; padding:10px 12px; background:var(--soft); }
.cv-card h4 { margin:0 0 4px; font-size:12px; color:var(--navy); }
.cv-card a { color:var(--php); font-size:10.5px; text-decoration:none; word-break:break-all; }
.cv-foot { margin-top:16px; border-top:1px solid var(--line); padding-top:8px; font-size:10px; color:var(--muted); text-align:center; }
@media print {
  body { background:#fff; }
  .cv-toolbar { display:none; }
  .cv-sheet { margin:0; box-shadow:none; width:auto; min-height:auto; }
  @page { size:A4; margin:10mm; }
}
@media (max-width:820px) {
  .cv-sheet { width:100%; padding:18px; margin:10px auto; }
  .cv-grid2 { grid-template-columns:1fr; }
}
`;

export default Curriculo;
