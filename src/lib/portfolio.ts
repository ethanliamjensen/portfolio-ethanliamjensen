import fallback from "../../public/content/portfolio.json";
import type { Lang } from "./i18n";

export type Highlight = { id: string; label: string; detail: string };
export type Skill = {
  id: string;
  category: string;
  icon: string;
  technologies: string[];
  description: string;
};
export type Experience = {
  id: string;
  company: string;
  period: string;
  role: string;
  description: string;
  technologies: string[];
};
export type Project = {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  image: string;
  link: string;
  githubLink: string;
  featured: boolean;
  isPrivate: boolean;
};
export type Education = { id: string; title: string; place: string };
export type SpokenLanguage = { id: string; label: string; level: string; detail?: string };

/**
 * Conteúdo em inglês. Guarda apenas o que muda em relação ao português:
 * o que faltar aqui cai automaticamente para o texto em português.
 */
export type EnContent = {
  profile?: Partial<PortfolioContent["profile"]>;
  highlights?: { id: string; label?: string; detail?: string }[];
  skillsIntro?: Partial<PortfolioContent["skillsIntro"]>;
  skills?: { id: string; category?: string; description?: string; technologies?: string[] }[];
  experienceIntro?: Partial<PortfolioContent["experienceIntro"]>;
  experiences?: {
    id: string;
    company?: string;
    period?: string;
    role?: string;
    description?: string;
    technologies?: string[];
  }[];
  projectsIntro?: Partial<PortfolioContent["projectsIntro"]>;
  projects?: { id: string; title?: string; description?: string; technologies?: string[] }[];
  education?: { id: string; title?: string; place?: string }[];
  languages?: { id: string; label?: string; level?: string; detail?: string }[];
  courses?: string[];
  contact?: Partial<PortfolioContent["contact"]>;
};

export type PortfolioContent = {
  profile: {
    name: string;
    nameNote: string;
    showNameNote: boolean;
    role: string;
    summary: string;
    objective: string;
    location: string;
    phone: string;
    phoneHref: string;
    email: string;
    github: string;
    linkedin: string;
    photo: string;
    brand: string;
    showCv: boolean;
    cvLabel: string;
    cvUrl: string;
  };
  highlights: Highlight[];
  skillsIntro: { title: string; subtitle: string; badges: string[] };
  skills: Skill[];
  experienceIntro: { title: string; subtitle: string };
  experiences: Experience[];
  projectsIntro: { title: string; subtitle: string };
  projects: Project[];
  education: Education[];
  languages: SpokenLanguage[];
  courses: string[];
  contact: { eyebrow: string; title: string; subtitle: string };
  /** Tradução em inglês (opcional). Sem ela, o site usa o português. */
  en?: EnContent;
};

export const ICON_OPTIONS = [
  { id: "ts", label: "TypeScript" },
  { id: "js", label: "JavaScript" },
  { id: "node", label: "Node / servidor" },
  { id: "java", label: "Java / Spring Boot" },
  { id: "python", label: "Python (3ª linguagem)" },
  { id: "cpp", label: "C / C++" },
  { id: "rma", label: "Suporte / RMA" },
  { id: "ai", label: "Inteligência artificial" },
  { id: "legacy", label: "Legado" },
  { id: "web", label: "Web" },
  { id: "sql", label: "Banco de dados" },
  { id: "mobile", label: "Mobile" },
  { id: "security", label: "Segurança" },
  { id: "cloud", label: "Cloud" },
] as const;

export const fallbackPortfolio = fallback as PortfolioContent;

const DRAFT_KEY = "portfolio-draft-v1";

/** Credenciais padrão do painel (trocáveis no próprio painel). */
export const DEFAULT_ADMIN = { user: "ethan", pass: "jensen2026" };
export const ADMIN_AUTH_KEY = "portfolio-admin-auth-v1";
export const GH_PUBLISH_KEY = "portfolio-gh-publish-v1";

/**
 * Credenciais do painel versionadas no repositório (public/content/admin.json).
 * Guardamos apenas o hash da senha (PBKDF2), então o arquivo pode ser público:
 * o login passa a valer em qualquer navegador, sem depender do localStorage.
 */
export const ADMIN_PATH = "public/content/admin.json";
export const ADMIN_HINT_KEY = "portfolio-hint-v1";
export const PBKDF2_ITERATIONS = 150000;

export type AdminConfig = { user: string; salt: string; passHash: string; hint: string };

export function randomSalt(): string {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashPassword(pass: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function fetchAdminConfig(): Promise<AdminConfig | null> {
  try {
    const url = `${import.meta.env.BASE_URL}content/admin.json?t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as AdminConfig;
    if (!data?.user || !data?.salt || !data?.passHash) return null;
    return data;
  } catch {
    return null;
  }
}

export function loadAdminHint(): string {
  try {
    return localStorage.getItem(ADMIN_HINT_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveAdminHint(hint: string) {
  try {
    localStorage.setItem(ADMIN_HINT_KEY, hint);
  } catch {
    /* ignore */
  }
}

export type AdminAuth = { user: string; pass: string };
export type GhPublish = {
  token: string;
  owner: string;
  repo: string;
  path: string;
  branch: string;
};

export function loadAdminAuth(): AdminAuth {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return DEFAULT_ADMIN;
    const parsed = JSON.parse(raw) as AdminAuth;
    return parsed?.user && parsed?.pass ? parsed : DEFAULT_ADMIN;
  } catch {
    return DEFAULT_ADMIN;
  }
}

export function saveAdminAuth(auth: AdminAuth) {
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(auth));
}

export function loadGhPublish(): GhPublish {
  const base: GhPublish = {
    token: "",
    owner: "ethanliamjensen",
    repo: "portfolio-ethanliamjensen",
    path: "public/content/portfolio.json",
    branch: "main",
  };
  try {
    const raw = localStorage.getItem(GH_PUBLISH_KEY);
    if (!raw) return base;
    return { ...base, ...(JSON.parse(raw) as Partial<GhPublish>) };
  } catch {
    return base;
  }
}

export function saveGhPublish(cfg: GhPublish) {
  localStorage.setItem(GH_PUBLISH_KEY, JSON.stringify(cfg));
}

export function loadDraft(): PortfolioContent | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortfolioContent;
    if (!parsed?.profile?.name || !Array.isArray(parsed.skills)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraft(content: PortfolioContent) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
  } catch {
    /* foto grande demais para o navegador; o rascunho segue só na memória */
  }
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export async function fetchPublishedPortfolio(): Promise<PortfolioContent | null> {
  try {
    const url = `${import.meta.env.BASE_URL}content/portfolio.json?t=${Date.now()}`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as PortfolioContent;
    if (!data?.profile?.name) return null;
    return data;
  } catch {
    return null;
  }
}

export function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function reorder<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function publicUrl(path: string) {
  if (!path) return "";
  if (/^(https?:|data:|blob:|asset:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${path.replace(/^\//, "")}`;
}

/** Remove chaves vazias para que o valor em português sirva de reserva. */
function fill<T extends Record<string, unknown>>(base: T, over?: Partial<T>): T {
  if (!over) return base;
  const out = { ...base };
  for (const [key, value] of Object.entries(over)) {
    if (value === undefined || value === null || value === "") continue;
    (out as Record<string, unknown>)[key] = value;
  }
  return out;
}

function mergeById<T extends { id: string }>(base: T[], over?: Partial<T>[]): T[] {
  if (!over?.length) return base;
  const byId = new Map(over.map((item) => [item.id, item]));
  return base.map((item) => {
    const patch = byId.get(item.id);
    return patch ? fill(item as Record<string, unknown>, patch as Record<string, unknown>) as T : item;
  });
}

/** Aplica a tradução em inglês (quando existir). Em português, devolve o original. */
export function localize(content: PortfolioContent, lang: Lang): PortfolioContent {
  if (lang !== "en" || !content.en) return content;
  const en = content.en;
  return {
    ...content,
    profile: fill(content.profile, en.profile),
    highlights: mergeById(content.highlights, en.highlights),
    skillsIntro: fill(content.skillsIntro, en.skillsIntro),
    skills: mergeById(content.skills, en.skills),
    experienceIntro: fill(content.experienceIntro, en.experienceIntro),
    experiences: mergeById(content.experiences, en.experiences),
    projectsIntro: fill(content.projectsIntro, en.projectsIntro),
    projects: mergeById(content.projects, en.projects),
    education: mergeById(content.education, en.education),
    languages: mergeById(content.languages, en.languages),
    courses: en.courses ?? content.courses,
    contact: fill(content.contact, en.contact),
  };
}
