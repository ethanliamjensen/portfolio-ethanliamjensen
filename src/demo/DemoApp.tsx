import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Languages,
  Search,
  Server,
  Loader2,
  CheckCircle2,
  FileCode2,
  Braces,
} from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";
import { useLang, toggleLang } from "../lib/i18n";

/**
 * Demo interativa — React + TypeScript.
 * Pequena aplicação que destaca as habilidades do perfil:
 *  - TypeScript: dados tipados, contrato explícito e checagem de tipo.
 *  - JavaScript: arrays, async/await e interação com o DOM/estado.
 *  - Node.js: uma chamada de API simulada (mesmo formato de REST).
 * O tema usa o azul do TypeScript, o amarelo do JavaScript e
 * preto/branco no resto para garantir leitura.
 */

type SkillGroup = "core" | "api" | "support";

type Skill = {
  id: string;
  name: string;
  group: SkillGroup;
  level: number; // 0–100
};

/** Contrato de resposta da "API" simulada. */
type ApiResponse<T> = {
  status: number;
  endpoint: string;
  data: T;
  total: number;
  generatedAt: string;
};

type Strings = {
  eyebrow: string;
  title: string;
  subtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  results: (n: number) => string;
  empty: string;
  modelLabel: string;
  apiLabel: string;
  apiHint: string;
  callApi: string;
  loading: string;
  idle: string;
  group: Record<SkillGroup, string>;
  back: string;
  builtWith: string;
};

const SKILLS: Skill[] = [
  { id: "ts", name: "TypeScript", group: "core", level: 95 },
  { id: "js", name: "JavaScript (ESNext · HTML5 · CSS3)", group: "core", level: 95 },
  { id: "node", name: "Node.js", group: "api", level: 92 },
  { id: "nestjs", name: "NestJS", group: "api", level: 88 },
  { id: "react", name: "React", group: "core", level: 88 },
  { id: "vue", name: "Vue.js", group: "core", level: 85 },
  { id: "next", name: "Next.js", group: "core", level: 84 },
  { id: "tailwind", name: "Tailwind CSS", group: "core", level: 88 },
  { id: "java", name: "Java & Spring Boot", group: "api", level: 85 },
  { id: "python", name: "Python (3ª linguagem · Automation & APIs)", group: "api", level: 78 },
  { id: "rest", name: "REST API + JWT + Swagger", group: "api", level: 88 },
  { id: "sql", name: "Database Management (PostgreSQL · MySQL · Oracle)", group: "api", level: 84 },
  { id: "support", name: "IT Support, Hardware Diagnostics (RMA) & IT Infrastructure", group: "support", level: 92 },
  { id: "ai", name: "Artificial Intelligence (AI) & Machine Learning (ML)", group: "support", level: 82 },
];

const COPY: Record<"pt" | "en", Strings> = {
  pt: {
    eyebrow: "Demo interativa",
    title: "React + TypeScript na prática",
    subtitle:
      "Uma página enxuta que mostra tipagem forte, estado no React e uma chamada de API no formato Node.js — sem pesar no portfólio.",
    searchLabel: "Busca tipada",
    searchPlaceholder: "Filtrar habilidades (ex.: node)",
    results: (n) => `${n} habilidade${n === 1 ? "" : "s"} encontrada${n === 1 ? "" : "s"}`,
    empty: "Nada encontrado para esse termo.",
    modelLabel: "Modelo de dados",
    apiLabel: "API simulada (Node.js)",
    apiHint: "Pressione para chamar GET /api/skills com async/await e ver a resposta JSON.",
    callApi: "Chamar /api/skills",
    loading: "Carregando…",
    idle: "Ocioso",
    group: { core: "Núcleo", api: "Back end", support: "Complementar" },
    back: "Voltar ao portfólio",
    builtWith: "Feito com",
  },
  en: {
    eyebrow: "Interactive demo",
    title: "React + TypeScript in practice",
    subtitle:
      "A lean page that shows strong typing, React state and a Node.js-style API call — without weighing down the portfolio.",
    searchLabel: "Typed search",
    searchPlaceholder: "Filter skills (e.g. node)",
    results: (n) => `${n} skill${n === 1 ? "" : "s"} found`,
    empty: "Nothing found for that term.",
    modelLabel: "Data model",
    apiLabel: "Mock API (Node.js)",
    apiHint: "Press to call GET /api/skills with async/await and inspect the JSON response.",
    callApi: "Call /api/skills",
    loading: "Loading…",
    idle: "Idle",
    group: { core: "Core", api: "Back end", support: "Complementary" },
    back: "Back to portfolio",
    builtWith: "Built with",
  },
};

/** Interface mostrada na tela: é o mesmo tipo `Skill` usado pelo componente. */
const MODEL_SOURCE = `interface Skill {
  id: string;
  name: string;
  group: "core" | "api" | "support";
  level: number; // 0–100
}

type ApiResponse<T> = {
  status: number;
  endpoint: string;
  data: T;
  total: number;
  generatedAt: string;
};`;

const GROUP_STYLE: Record<SkillGroup, string> = {
  core: "text-portfolio-primary",
  api: "text-portfolio-secondary",
  support: "text-muted-foreground",
};

/** Simula um endpoint REST do Node.js devolvendo as habilidades tipadas. */
function fetchSkills(): Promise<ApiResponse<Skill[]>> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        status: 200,
        endpoint: "GET /api/skills",
        data: SKILLS,
        total: SKILLS.length,
        generatedAt: new Date().toISOString(),
      });
    }, 700);
  });
}

const DemoApp = () => {
  const lang = useLang();
  const t = COPY[lang];

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [response, setResponse] = useState<ApiResponse<Skill[]> | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return SKILLS;
    return SKILLS.filter((s) => s.name.toLowerCase().includes(term));
  }, [query]);

  const callApi = async () => {
    setStatus("loading");
    setResponse(null);
    const result = await fetchSkills(); // async/await de verdade
    setResponse(result);
    setStatus("ok");
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--neuo-bg)" }}>
      <div className="container mx-auto px-6 py-10 max-w-5xl">
        {/* Barra superior */}
        <header className="flex flex-wrap items-center gap-3 mb-12">
          <a
            href={import.meta.env.BASE_URL}
            className="px-4 py-2.5 rounded-xl neuo-pressable text-foreground inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} /> {t.back}
          </a>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="px-3 py-2.5 rounded-xl neuo-pressable text-portfolio-primary inline-flex items-center gap-1.5"
              title={lang === "pt" ? "Switch to English" : "Mudar para português"}
            >
              <Languages size={18} />
              <span className="text-xs font-bold">{lang === "pt" ? "EN" : "PT"}</span>
            </button>
            <ThemeToggle />
          </div>
        </header>

        {/* Hero */}
        <section className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.4em] text-portfolio-secondary mb-4">{t.eyebrow}</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black portfolio-text-gradient tracking-tight mb-4">
            {t.title}
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t.subtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {[
              { Icon: FileCode2, label: "TypeScript", color: "text-portfolio-primary" },
              { Icon: Braces, label: "JavaScript", color: "text-portfolio-secondary" },
              { Icon: Server, label: "Node.js", color: "text-portfolio-primary" },
            ].map(({ Icon, label, color }) => (
              <span
                key={label}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold neuo-inset-sm inline-flex items-center gap-1.5 ${color}`}
              >
                <Icon size={14} /> {label}
              </span>
            ))}
          </div>
        </section>

        {/* Busca tipada */}
        <section className="neuo-flat rounded-3xl p-7 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <Search className="w-6 h-6 text-portfolio-primary" />
            <h2 className="text-xl font-bold text-foreground">{t.searchLabel}</h2>
          </div>

          <div className="neuo-inset rounded-2xl px-4 py-3 flex items-center gap-3 mb-5">
            <Search size={16} className="text-muted-foreground flex-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-sm"
            />
          </div>

          <p className="text-xs text-muted-foreground mb-5">{t.results(filtered.length)}</p>

          <ul className="space-y-3">
            {filtered.map((skill) => (
              <li key={skill.id} className="neuo-inset-sm rounded-2xl px-4 py-3">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="font-semibold text-foreground">{skill.name}</span>
                  <span className={`text-[11px] font-semibold uppercase tracking-wide ${GROUP_STYLE[skill.group]}`}>
                    {t.group[skill.group]}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-portfolio-primary"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </li>
            ))}
            {filtered.length === 0 && <li className="text-sm text-muted-foreground">{t.empty}</li>}
          </ul>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Modelo de dados (TypeScript) */}
          <section className="neuo-flat rounded-3xl p-7">
            <div className="flex items-center gap-3 mb-5">
              <FileCode2 className="w-6 h-6 text-portfolio-primary" />
              <h2 className="text-xl font-bold text-foreground">{t.modelLabel}</h2>
            </div>
            <pre className="neuo-inset rounded-2xl p-4 text-xs leading-relaxed overflow-auto text-foreground">
              <code>{MODEL_SOURCE}</code>
            </pre>
          </section>

          {/* API simulada (Node.js) */}
          <section className="neuo-flat rounded-3xl p-7">
            <div className="flex items-center gap-3 mb-5">
              <Server className="w-6 h-6 text-portfolio-secondary" />
              <h2 className="text-xl font-bold text-foreground">{t.apiLabel}</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{t.apiHint}</p>
            <button
              onClick={callApi}
              disabled={status === "loading"}
              className="px-6 py-3 rounded-2xl neuo-pressable text-portfolio-primary font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> {t.loading}
                </>
              ) : (
                <>
                  <Server className="w-4 h-4" /> {t.callApi}
                </>
              )}
            </button>

            <div className="mt-5">
              {status === "ok" && response ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold text-portfolio-primary mb-3">
                    <CheckCircle2 size={14} /> {response.status} · {response.endpoint}
                  </div>
                  <pre className="neuo-inset rounded-2xl p-4 text-xs leading-relaxed overflow-auto max-h-72 text-foreground">
                    <code>{JSON.stringify(response, null, 2)}</code>
                  </pre>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">{t.idle}</p>
              )}
            </div>
          </section>
        </div>

        <footer className="mt-14 text-center text-xs text-muted-foreground">
          {t.builtWith}{" "}
          <span className="font-semibold text-portfolio-primary">React</span> ·{" "}
          <span className="font-semibold text-portfolio-primary">TypeScript</span> ·{" "}
          <span className="font-semibold text-portfolio-secondary">JavaScript</span> ·{" "}
          <span className="font-semibold text-portfolio-primary">Node.js</span>
        </footer>
      </div>
    </div>
  );
};

export default DemoApp;
