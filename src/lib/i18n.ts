import { useSyncExternalStore } from "react";

export type Lang = "pt" | "en";

export const LANG_KEY = "portfolio-lang-v1";

export type UiStrings = {
  nav: { home: string; skills: string; experience: string; projects: string; contact: string };
  hero: { viewProjects: string; adminPanel: string };
  sections: { education: string; languages: string; learning: string };
  project: { privateProject: string; preview: string; soon: string; privateCode: string; privateSource: string };
  skill: { hover: string };
  contact: { connect: string; seeProjects: string; rights: string };
  langButton: string;
  docTitle: string;
};

export const UI: Record<Lang, UiStrings> = {
  pt: {
    nav: { home: "Início", skills: "Habilidades", experience: "Experiência", projects: "Projetos", contact: "Contato" },
    hero: { viewProjects: "Ver projetos", adminPanel: "Painel administrativo" },
    sections: {
      education: "Formação",
      languages: "Idiomas",
      learning: "Aprendizado contínuo em novas linguagens e frameworks",
    },
    project: {
      privateProject: "Projeto Privado",
      preview: "Ver Preview",
      soon: "Em breve",
      privateCode: "Código privado",
      privateSource: "Código-fonte privado",
    },
    skill: { hover: "Passe o mouse" },
    contact: { connect: "Conecte-se comigo", seeProjects: "Veja meus projetos", rights: "Todos os direitos reservados." },
    langButton: "Mudar para inglês",
    docTitle: "Ethan Liam Jensen Barreto — Analista de Sistemas e Desenvolvedor Full Stack (Node.js · Java · TypeScript · JavaScript)",
  },
  en: {
    nav: { home: "Home", skills: "Skills", experience: "Experience", projects: "Projects", contact: "Contact" },
    hero: { viewProjects: "View projects", adminPanel: "Admin panel" },
    sections: {
      education: "Education",
      languages: "Languages",
      learning: "Continuous learning in new languages and frameworks",
    },
    project: {
      privateProject: "Private Project",
      preview: "View Preview",
      soon: "Coming soon",
      privateCode: "Private code",
      privateSource: "Private source code",
    },
    skill: { hover: "Hover" },
    contact: { connect: "Connect with me", seeProjects: "See my projects", rights: "All rights reserved." },
    langButton: "Switch to Portuguese",
    docTitle: "Ethan Liam Jensen Barreto — Systems Analyst and Full Stack Developer (Node.js · Java · TypeScript · JavaScript)",
  },
};

/** Idioma inicial: preferência salva, senão o idioma do navegador. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* ignore */
  }
  try {
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) || [];
    for (const tag of list) {
      const code = (tag || "").toLowerCase();
      if (code.startsWith("pt")) return "pt";
      if (code.startsWith("en")) return "en";
    }
  } catch {
    /* ignore */
  }
  return "pt";
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

export function applyLangMeta(lang: Lang): void {
  document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
  document.title = UI[lang].docTitle;
}

/** Caminho do currículo impresso por idioma. */
export function cvPath(lang: Lang): string {
  return lang === "en" ? "curriculo/en/" : "curriculo/";
}

/**
 * Estado do idioma compartilhado por todo o site (sem Context).
 * Qualquer componente lê com useLang() e reage à troca na hora.
 */
let currentLang: Lang = "pt";
let initialized = false;
const listeners = new Set<() => void>();

export function initLang(): void {
  if (initialized) return;
  initialized = true;
  currentLang = detectLang();
  applyLangMeta(currentLang);
}

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang): void {
  if (lang === currentLang) return;
  currentLang = lang;
  saveLang(lang);
  applyLangMeta(lang);
  listeners.forEach((notify) => notify());
}

export function toggleLang(): void {
  setLang(currentLang === "pt" ? "en" : "pt");
}

function subscribeLang(notify: () => void): () => void {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribeLang, getLang, getLang);
}
