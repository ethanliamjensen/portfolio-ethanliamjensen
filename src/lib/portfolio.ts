import fallback from "../../public/content/portfolio.json";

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
export type SpokenLanguage = { id: string; label: string; level: string };

export type PortfolioContent = {
  profile: {
    name: string;
    nameNote: string;
    showNameNote: boolean;
    role: string;
    summary: string;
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
  contact: { eyebrow: string; title: string; subtitle: string };
};

export const ICON_OPTIONS = [
  { id: "php", label: "PHP / código" },
  { id: "node", label: "Node / servidor" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C / C++" },
  { id: "python", label: "Python" },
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
    owner: "reinaldobarreto",
    repo: "portfolio-reinaldo",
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
