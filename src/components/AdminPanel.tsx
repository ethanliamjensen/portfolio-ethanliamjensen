import { useEffect, useRef, useState } from "react";
import {
  X,
  Lock,
  Plus,
  Trash2,
  GripVertical,
  Download,
  Save,
  RotateCcw,
  Cloud,
  LogOut,
  User,
  KeyRound,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import {
  DEFAULT_ADMIN,
  ADMIN_HINT_KEY,
  ADMIN_PATH,
  ICON_OPTIONS,
  fetchAdminConfig,
  hashPassword,
  newId,
  randomSalt,
  reorder,
  saveDraft,
  clearDraft,
  saveAdminHint,
  loadGhPublish,
  saveGhPublish,
} from "../lib/portfolio";
import type {
  AdminConfig,
  Education,
  Experience,
  GhPublish,
  Highlight,
  PortfolioContent,
  Project,
  Skill,
  SpokenLanguage,
} from "../lib/portfolio";
import { resolveImage } from "../lib/assets";

interface AdminPanelProps {
  content: PortfolioContent;
  onChange: (next: PortfolioContent) => void;
  onClose: () => void;
}

type ListKey = "highlights" | "skills" | "experiences" | "projects" | "education" | "languages";

const AUTOSAVE_KEY = "portfolio-autosave-v1";

const TABS = [
  { id: "perfil", label: "Perfil" },
  { id: "destaques", label: "Destaques" },
  { id: "habilidades", label: "Habilidades" },
  { id: "experiencias", label: "Experiências" },
  { id: "projetos", label: "Projetos" },
  { id: "formacao", label: "Formação" },
  { id: "idiomas", label: "Idiomas" },
  { id: "textos", label: "Textos & Contato" },
  { id: "publicar", label: "Publicar" },
] as const;

const inputCls =
  "w-full px-3 py-2 rounded-xl bg-transparent text-sm text-foreground outline-none neuo-inset-sm placeholder:text-muted-foreground/60 focus:ring-1 focus:ring-portfolio-primary";

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
    {children}
  </span>
);

const TextField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) => (
  <label className="block">
    <Label>{label}</Label>
    <input className={inputCls} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  </label>
);

const AreaField = ({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  rows?: number;
}) => (
  <label className="block">
    <Label>{label}</Label>
    <textarea className={inputCls} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
  </label>
);

const ToggleRow = ({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) => (
  <button
    type="button"
    onClick={() => onChange(!value)}
    className="flex items-center justify-between gap-3 w-full px-3 py-2 rounded-xl neuo-inset-sm text-left"
  >
    <span>
      <span className="block text-sm font-semibold text-foreground">{label}</span>
      {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
    </span>
    <span
      className={`relative w-12 h-6 rounded-full transition-colors ${
        value ? "bg-portfolio-primary" : "bg-muted"
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
          value ? "left-6" : "left-0.5"
        }`}
      />
    </span>
  </button>
);

const ChipsField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
}) => {
  const [text, setText] = useState((value ?? []).join(", "));
  useEffect(() => {
    setText((value ?? []).join(", "));
  }, [value]);
  return (
    <label className="block">
      <Label>{label}</Label>
      <input
        className={inputCls}
        value={text}
        placeholder="separe por vírgula"
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          );
        }}
      />
    </label>
  );
};

const ImageField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
}) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      alert("Imagem muito grande (máx ~1,5 MB) para guardar no navegador.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-xl neuo-inset-sm overflow-hidden flex-none flex items-center justify-center">
          {value ? (
            <img src={resolveImage(value)} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-[10px] text-muted-foreground">sem img</span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input type="file" accept="image/*" onChange={handleFile} className="text-[11px] text-muted-foreground" />
          <input
            className={inputCls}
            value={value?.startsWith("data:") ? "" : value ?? ""}
            placeholder="ou cole uma URL/asset:profile"
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

const AdminPanel = ({ content, onChange, onClose }: AdminPanelProps) => {
  const [authed, setAuthed] = useState(false);
  const [remoteAuth, setRemoteAuth] = useState<AdminConfig | null>(null);
  const [isDefaultPw, setIsDefaultPw] = useState(true);
  const [credsUser, setCredsUser] = useState(DEFAULT_ADMIN.user);
  const [newPass, setNewPass] = useState("");
  const [userInput, setUserInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("perfil");
  const [gh, setGh] = useState<GhPublish>(() => loadGhPublish());
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTOSAVE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const dragFrom = useRef<number | null>(null);
  const lastSavedRef = useRef<string>(JSON.stringify(content));
  const autoSaveTimer = useRef<number | null>(null);
  const [hint, setHint] = useState<string>(() => {
    try {
      return localStorage.getItem(ADMIN_HINT_KEY) ?? "";
    } catch {
      return "";
    }
  });

  // Trava o scroll do body enquanto o painel está aberto
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Credenciais versionadas no repositório: valem em qualquer navegador/internet.
  useEffect(() => {
    let alive = true;
    void fetchAdminConfig().then(async (cfg) => {
      if (!alive || !cfg) return;
      setRemoteAuth(cfg);
      setCredsUser(cfg.user);
      setHint(cfg.hint ?? "");
      const defaultHash = await hashPassword(DEFAULT_ADMIN.pass, cfg.salt);
      if (alive) setIsDefaultPw(cfg.passHash === defaultHash && cfg.user === DEFAULT_ADMIN.user);
    });
    return () => {
      alive = false;
    };
  }, []);

  const commit = (next: PortfolioContent) => {
    onChange(next);
    saveDraft(next);
  };

  const patchProfile = (patch: Partial<PortfolioContent["profile"]>) =>
    commit({ ...content, profile: { ...content.profile, ...patch } });

  const setList = <K extends ListKey>(key: K, items: PortfolioContent[K]) =>
    commit({ ...content, [key]: items } as PortfolioContent);

  const updateItem = (key: ListKey, index: number, patch: Record<string, unknown>) => {
    const list = (content[key] as Record<string, unknown>[]).slice();
    list[index] = { ...list[index], ...patch };
    setList(key, list as never);
  };

  const removeItem = (key: ListKey, index: number) => {
    const list = (content[key] as unknown[]).slice();
    list.splice(index, 1);
    setList(key, list as never);
  };

  const moveItem = (key: ListKey, from: number, to: number) => {
    setList(key, reorder(content[key] as unknown[], from, to) as never);
  };

  const onDragStart = (index: number) => () => {
    dragFrom.current = index;
  };
  const onDragEnter = (key: ListKey, index: number) => () => {
    if (dragFrom.current === null || dragFrom.current === index) return;
    moveItem(key, dragFrom.current, index);
    dragFrom.current = index;
  };
  const onDragEnd = () => {
    dragFrom.current = null;
  };

  const doLogin = async () => {
    const cfg = remoteAuth;
    if (cfg) {
      const h = await hashPassword(passInput, cfg.salt);
      if (userInput.trim() === cfg.user && h === cfg.passHash) {
        setAuthed(true);
        setLoginError("");
        return;
      }
    } else if (userInput.trim() === DEFAULT_ADMIN.user && passInput === DEFAULT_ADMIN.pass) {
      setAuthed(true);
      setLoginError("");
      return;
    }
    setLoginError("Usuário ou senha inválidos.");
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Arquivo portfolio.json gerado. Coloque-o em public/content/ e faça o commit.");
  };

  const saveToGithub = async (silent = false): Promise<boolean> => {
    if (!gh.token) {
      setStatus("Informe um token do GitHub (Personal Access Token com permissão de conteúdo) na aba Publicar.");
      return false;
    }
    setSaving(true);
    if (!silent) setStatus("Salvando no GitHub...");
    try {
      const api = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${gh.path}`;
      const headers = {
        Authorization: `Bearer ${gh.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      };
      let sha: string | undefined;
      const getRes = await fetch(`${api}?ref=${encodeURIComponent(gh.branch)}`, { headers });
      if (getRes.ok) {
        const data = (await getRes.json()) as { sha?: string };
        sha = data.sha;
      }
      const json = JSON.stringify(content, null, 2);
      const contentB64 = btoa(unescape(encodeURIComponent(json)));
      const res = await fetch(api, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: "chore: atualiza conteúdo do portfólio via painel",
          content: contentB64,
          branch: gh.branch,
          ...(sha ? { sha } : {}),
        }),
      });
      if (res.ok) {
        setStatus(silent ? "Alterações salvas no GitHub automaticamente." : "Salvo! O GitHub Pages atualiza em cerca de 1 minuto.");
        return true;
      }
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      setStatus(`Falha ao salvar: ${err.message ?? res.status}`);
      return false;
    } catch (e) {
      setStatus(`Erro de rede: ${String(e)}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (!gh.token) {
      setTab("publicar");
      setStatus("Cole seu token (PAT) em Publicar e clique em Salvar novamente para gravar no GitHub.");
      return;
    }
    void saveToGithub(false);
  };

  const toggleAutoSave = () => {
    const next = !autoSave;
    setAutoSave(next);
    try {
      localStorage.setItem(AUTOSAVE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    setStatus(
      next
        ? "Auto-salvar ligado: cada alteração é enviada ao GitHub automaticamente após alguns segundos."
        : "Auto-salvar desligado."
    );
  };

  const updateHint = (value: string) => {
    setHint(value);
    saveAdminHint(value);
  };

  // Grava um arquivo qualquer no repositório (usado para trocar as credenciais).
  const saveRepoFile = async (path: string, json: string, message: string): Promise<boolean> => {
    if (!gh.token) {
      setStatus("Informe um token do GitHub (PAT) na aba Publicar para salvar globalmente.");
      return false;
    }
    try {
      const api = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${path}`;
      const headers = {
        Authorization: `Bearer ${gh.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      };
      let sha: string | undefined;
      const getRes = await fetch(`${api}?ref=${encodeURIComponent(gh.branch)}`, { headers });
      if (getRes.ok) {
        const data = (await getRes.json()) as { sha?: string };
        sha = data.sha;
      }
      const contentB64 = btoa(unescape(encodeURIComponent(json)));
      const res = await fetch(api, {
        method: "PUT",
        headers,
        body: JSON.stringify({ message, content: contentB64, branch: gh.branch, ...(sha ? { sha } : {}) }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  // Troca login/senha no arquivo versionado — passa a valer em qualquer navegador.
  const saveCredentials = async () => {
    setSaving(true);
    try {
      const user = credsUser.trim() || DEFAULT_ADMIN.user;
      const salt = newPass ? randomSalt() : remoteAuth?.salt ?? randomSalt();
      const passHash = newPass
        ? await hashPassword(newPass, salt)
        : remoteAuth?.passHash ?? (await hashPassword(DEFAULT_ADMIN.pass, salt));
      const cfg: AdminConfig = { user, salt, passHash, hint };
      const ok = await saveRepoFile(ADMIN_PATH, `${JSON.stringify(cfg, null, 2)}\n`, "chore: atualiza credenciais do painel");
      if (!ok) {
        setStatus("Não foi possível salvar as credenciais. Confira o token na aba Publicar.");
        return;
      }
      setRemoteAuth(cfg);
      setNewPass("");
      const defaultHash = await hashPassword(DEFAULT_ADMIN.pass, salt);
      setIsDefaultPw(cfg.passHash === defaultHash && cfg.user === DEFAULT_ADMIN.user);
      setStatus("Credenciais salvas no repositório. Já valem em qualquer navegador (~1 min).");
    } finally {
      setSaving(false);
    }
  };

  // Auto-salvar: envia ao GitHub com debounce sempre que o conteúdo muda.
  useEffect(() => {
    if (!autoSave || !gh.token) return;
    const snapshot = JSON.stringify(content);
    if (snapshot === lastSavedRef.current) return;
    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = window.setTimeout(() => {
      void saveToGithub(true).then((ok) => {
        if (ok) lastSavedRef.current = snapshot;
      });
    }, 2500);
    return () => {
      if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, autoSave, gh.token]);

  const resetDraft = () => {
    clearDraft();
    setStatus("Rascunho local removido. Recarregue a página para voltar ao conteúdo publicado.");
  };

  // ---------------------------- LOGIN ----------------------------
  if (!authed) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-sm rounded-3xl neuo-flat p-7 relative">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl neuo-pressable text-muted-foreground">
            <X size={16} />
          </button>
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl neuo-inset-sm flex items-center justify-center text-portfolio-primary">
            <Lock size={24} />
          </div>
          <h2 className="text-xl font-black text-center text-foreground mb-1">Painel administrativo</h2>
          <p className="text-xs text-center text-muted-foreground mb-6">Entre para editar o portfólio</p>
          <div className="space-y-3">
            <label className="block">
              <Label>Usuário</Label>
              <input className={inputCls} value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="usuário" />
            </label>
            <label className="block">
              <Label>Senha</Label>
              <input
                type="password"
                className={inputCls}
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void doLogin()}
                placeholder="senha"
              />
            </label>
          </div>
          {loginError && <p className="text-xs text-portfolio-red mt-3">{loginError}</p>}
          <button onClick={() => void doLogin()} className="mt-6 w-full py-3 rounded-2xl neuo-pressable text-portfolio-primary font-bold">
            Entrar
          </button>
          {hint.trim() ? (
            <p className="text-[10px] text-muted-foreground mt-4 text-center leading-relaxed">
              Dica de senha: <b>{hint.trim()}</b>
            </p>
          ) : isDefaultPw ? (
            <p className="text-[10px] text-muted-foreground mt-4 text-center leading-relaxed">
              Acesso padrão: <b>ethan</b> / <b>jensen2026</b> — troque em Publicar → Segurança.
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // ---------------------------- PAINEL ----------------------------
  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md overflow-hidden flex flex-col">
      {/* Topbar */}
      <header className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl neuo-inset-sm flex items-center justify-center text-portfolio-primary flex-none">
            <KeyRound size={16} />
          </span>
          <span className="font-bold text-foreground truncate">Painel · {content.profile.name}</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button
            onClick={toggleAutoSave}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
              autoSave ? "neuo-inset-sm text-portfolio-primary" : "neuo-pressable text-muted-foreground"
            }`}
            title="Enviar as alterações ao GitHub automaticamente"
          >
            <Cloud size={14} /> Auto-salvar: {autoSave ? "ON" : "OFF"}
          </button>
          <button
            onClick={handleSaveClick}
            disabled={saving}
            className="px-3 py-2 rounded-xl neuo-pressable text-xs font-bold text-portfolio-primary inline-flex items-center gap-1.5 disabled:opacity-60"
            title="Salvar as alterações no GitHub Pages"
          >
            <Save size={14} /> {saving ? "Salvando..." : "Salvar"}
          </button>
          <button
            onClick={() => { setAuthed(false); setUserInput(""); setPassInput(""); }}
            className="px-3 py-2 rounded-xl neuo-pressable text-xs font-semibold text-muted-foreground inline-flex items-center gap-1.5"
          >
            <LogOut size={14} /> Sair
          </button>
          <button onClick={onClose} className="px-3 py-2 rounded-xl neuo-pressable text-xs font-bold text-portfolio-primary inline-flex items-center gap-1.5">
            <X size={14} /> Fechar
          </button>
        </div>
      </header>

      {isDefaultPw && (
        <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-2 border-b border-border bg-portfolio-primary/10">
          <span className="text-xs text-portfolio-primary inline-flex items-center gap-1.5">
            <AlertTriangle size={14} className="flex-none" />
            Você ainda está usando o login/senha padrão. Troque para proteger o painel.
          </span>
          <button
            onClick={() => setTab("publicar")}
            className="flex-none px-3 py-1.5 rounded-xl neuo-pressable text-xs font-bold text-portfolio-primary"
          >
            Trocar agora
          </button>
        </div>
      )}

      {status && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[110] max-w-[90%] md:max-w-md px-4 py-3 rounded-2xl neuo-flat text-xs text-portfolio-primary text-center shadow-lg">
          {status}
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Tabs */}
        <nav className="md:w-52 flex-none border-b md:border-b-0 md:border-r border-border p-2 md:p-3 flex md:flex-col gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === t.id ? "neuo-inset-sm text-portfolio-primary" : "neuo-pressable text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 min-h-0">
          {/* PERFIL */}
          {tab === "perfil" && (
            <div className="max-w-2xl space-y-4">
              <TextField label="Nome público" value={content.profile.name} onChange={(v) => patchProfile({ name: v })} />
              <AreaField label="Observação sobre a alteração de nome" value={content.profile.nameNote} onChange={(v) => patchProfile({ nameNote: v })} rows={2} />
              <ToggleRow
                label="Exibir observação do nome"
                hint="Mostrar o aviso de alteração de nome no topo"
                value={content.profile.showNameNote}
                onChange={(v) => patchProfile({ showNameNote: v })}
              />
              <TextField label="Cargo / título" value={content.profile.role} onChange={(v) => patchProfile({ role: v })} />
              <AreaField label="Resumo" value={content.profile.summary} onChange={(v) => patchProfile({ summary: v })} rows={5} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField label="Localização" value={content.profile.location} onChange={(v) => patchProfile({ location: v })} />
                <TextField label="Telefone (exibido)" value={content.profile.phone} onChange={(v) => patchProfile({ phone: v })} />
                <TextField label="Telefone (href)" value={content.profile.phoneHref} onChange={(v) => patchProfile({ phoneHref: v })} />
                <TextField label="E-mail" value={content.profile.email} onChange={(v) => patchProfile({ email: v })} />
                <TextField label="GitHub" value={content.profile.github} onChange={(v) => patchProfile({ github: v })} />
                <TextField label="LinkedIn" value={content.profile.linkedin} onChange={(v) => patchProfile({ linkedin: v })} />
                <TextField label="Marca / assinatura" value={content.profile.brand} onChange={(v) => patchProfile({ brand: v })} />
              </div>
              <ImageField label="Foto de perfil" value={content.profile.photo} onChange={(v) => patchProfile({ photo: v })} />
              <div className="pt-2 border-t border-border space-y-3">
                <ToggleRow
                  label="Exibir currículo"
                  hint="Mostrar o botão do currículo no topo"
                  value={content.profile.showCv}
                  onChange={(v) => patchProfile({ showCv: v })}
                />
                <TextField label="Rótulo do botão do currículo" value={content.profile.cvLabel} onChange={(v) => patchProfile({ cvLabel: v })} />
                <TextField label="URL do currículo" value={content.profile.cvUrl} onChange={(v) => patchProfile({ cvUrl: v })} />
              </div>
            </div>
          )}

          {/* DESTAQUES */}
          {tab === "destaques" && (
            <div className="max-w-2xl space-y-3">
              <AddButton onClick={() => setList("highlights", [...content.highlights, { id: newId("hl"), label: "Nova linguagem", detail: "" } as Highlight])} label="Adicionar destaque" />
              {content.highlights.map((h, i) => (
                <Row key={h.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("highlights", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("highlights", i)}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextField label="Rótulo" value={h.label} onChange={(v) => updateItem("highlights", i, { label: v })} />
                    <TextField label="Detalhe" value={h.detail} onChange={(v) => updateItem("highlights", i, { detail: v })} />
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* HABILIDADES */}
          {tab === "habilidades" && (
            <div className="max-w-2xl space-y-3">
              <AddButton
                onClick={() =>
                  setList("skills", [
                    ...content.skills,
                    { id: newId("skill"), category: "Nova habilidade", icon: "php", technologies: [], description: "" } as Skill,
                  ])
                }
                label="Adicionar habilidade"
              />
              {content.skills.map((s, i) => (
                <Row key={s.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("skills", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("skills", i)}>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextField label="Categoria" value={s.category} onChange={(v) => updateItem("skills", i, { category: v })} />
                      <label className="block">
                        <Label>Ícone</Label>
                        <select className={inputCls} value={s.icon} onChange={(e) => updateItem("skills", i, { icon: e.target.value })}>
                          {ICON_OPTIONS.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <AreaField label="Descrição" value={s.description} onChange={(v) => updateItem("skills", i, { description: v })} />
                    <ChipsField label="Tecnologias" value={s.technologies} onChange={(v) => updateItem("skills", i, { technologies: v })} />
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* EXPERIÊNCIAS */}
          {tab === "experiencias" && (
            <div className="max-w-2xl space-y-3">
              <AddButton
                onClick={() =>
                  setList("experiences", [
                    ...content.experiences,
                    { id: newId("exp"), company: "Empresa", period: "Período", role: "Cargo", description: "", technologies: [] } as Experience,
                  ])
                }
                label="Adicionar experiência"
              />
              {content.experiences.map((x, i) => (
                <Row key={x.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("experiences", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("experiences", i)}>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextField label="Cargo" value={x.role} onChange={(v) => updateItem("experiences", i, { role: v })} />
                      <TextField label="Período" value={x.period} onChange={(v) => updateItem("experiences", i, { period: v })} />
                    </div>
                    <TextField label="Empresa" value={x.company} onChange={(v) => updateItem("experiences", i, { company: v })} />
                    <AreaField label="Descrição" value={x.description} onChange={(v) => updateItem("experiences", i, { description: v })} />
                    <ChipsField label="Tecnologias" value={x.technologies} onChange={(v) => updateItem("experiences", i, { technologies: v })} />
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* PROJETOS */}
          {tab === "projetos" && (
            <div className="max-w-2xl space-y-3">
              <AddButton
                onClick={() =>
                  setList("projects", [
                    ...content.projects,
                    {
                      id: newId("proj"),
                      title: "Novo projeto",
                      description: "",
                      technologies: [],
                      image: "",
                      link: "",
                      githubLink: "",
                      featured: false,
                      isPrivate: false,
                    } as Project,
                  ])
                }
                label="Adicionar projeto"
              />
              {content.projects.map((p, i) => (
                <Row key={p.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("projects", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("projects", i)}>
                  <div className="space-y-3">
                    <TextField label="Título" value={p.title} onChange={(v) => updateItem("projects", i, { title: v })} />
                    <AreaField label="Descrição" value={p.description} onChange={(v) => updateItem("projects", i, { description: v })} />
                    <ChipsField label="Tecnologias" value={p.technologies} onChange={(v) => updateItem("projects", i, { technologies: v })} />
                    <ImageField label="Imagem" value={p.image} onChange={(v) => updateItem("projects", i, { image: v })} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextField label="Link (preview)" value={p.link} onChange={(v) => updateItem("projects", i, { link: v })} />
                      <TextField label="Link (GitHub)" value={p.githubLink} onChange={(v) => updateItem("projects", i, { githubLink: v })} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <ToggleRow label="Destaque" value={p.featured} onChange={(v) => updateItem("projects", i, { featured: v })} />
                      <ToggleRow label="Privado" value={p.isPrivate} onChange={(v) => updateItem("projects", i, { isPrivate: v })} />
                    </div>
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* FORMAÇÃO */}
          {tab === "formacao" && (
            <div className="max-w-2xl space-y-3">
              <AddButton
                onClick={() => setList("education", [...content.education, { id: newId("edu"), title: "Curso", place: "" } as Education])}
                label="Adicionar formação"
              />
              {content.education.map((e, i) => (
                <Row key={e.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("education", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("education", i)}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextField label="Curso" value={e.title} onChange={(v) => updateItem("education", i, { title: v })} />
                    <TextField label="Instituição / ano" value={e.place} onChange={(v) => updateItem("education", i, { place: v })} />
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* IDIOMAS */}
          {tab === "idiomas" && (
            <div className="max-w-2xl space-y-3">
              <AddButton
                onClick={() => setList("languages", [...content.languages, { id: newId("lang"), label: "Idioma", level: "" } as SpokenLanguage])}
                label="Adicionar idioma"
              />
              {content.languages.map((l, i) => (
                <Row key={l.id} onDragStart={onDragStart(i)} onDragEnter={onDragEnter("languages", i)} onDragEnd={onDragEnd} onRemove={() => removeItem("languages", i)}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextField label="Idioma" value={l.label} onChange={(v) => updateItem("languages", i, { label: v })} />
                    <TextField label="Nível" value={l.level} onChange={(v) => updateItem("languages", i, { level: v })} />
                    <div className="sm:col-span-2">
                      <TextField label="Detalhe (leitura / escrita / fala)" value={l.detail} onChange={(v) => updateItem("languages", i, { detail: v })} />
                    </div>
                  </div>
                </Row>
              ))}
            </div>
          )}

          {/* TEXTOS & CONTATO */}
          {tab === "textos" && (
            <div className="max-w-2xl space-y-5">
              <SectionBox title="Habilidades (intro)">
                <TextField label="Título" value={content.skillsIntro.title} onChange={(v) => commit({ ...content, skillsIntro: { ...content.skillsIntro, title: v } })} />
                <AreaField label="Subtítulo" value={content.skillsIntro.subtitle} onChange={(v) => commit({ ...content, skillsIntro: { ...content.skillsIntro, subtitle: v } })} />
                <ChipsField label="Selos" value={content.skillsIntro.badges} onChange={(v) => commit({ ...content, skillsIntro: { ...content.skillsIntro, badges: v } })} />
              </SectionBox>
              <SectionBox title="Experiência (intro)">
                <TextField label="Título" value={content.experienceIntro.title} onChange={(v) => commit({ ...content, experienceIntro: { ...content.experienceIntro, title: v } })} />
                <AreaField label="Subtítulo" value={content.experienceIntro.subtitle} onChange={(v) => commit({ ...content, experienceIntro: { ...content.experienceIntro, subtitle: v } })} />
              </SectionBox>
              <SectionBox title="Projetos (intro)">
                <TextField label="Título" value={content.projectsIntro.title} onChange={(v) => commit({ ...content, projectsIntro: { ...content.projectsIntro, title: v } })} />
                <AreaField label="Subtítulo" value={content.projectsIntro.subtitle} onChange={(v) => commit({ ...content, projectsIntro: { ...content.projectsIntro, subtitle: v } })} />
              </SectionBox>
              <SectionBox title="Contato">
                <TextField label="Rótulo" value={content.contact.eyebrow} onChange={(v) => commit({ ...content, contact: { ...content.contact, eyebrow: v } })} />
                <TextField label="Título" value={content.contact.title} onChange={(v) => commit({ ...content, contact: { ...content.contact, title: v } })} />
                <AreaField label="Subtítulo" value={content.contact.subtitle} onChange={(v) => commit({ ...content, contact: { ...content.contact, subtitle: v } })} />
              </SectionBox>
            </div>
          )}

          {/* PUBLICAR */}
          {tab === "publicar" && (
            <div className="max-w-2xl space-y-5">
              <p className="text-xs text-muted-foreground leading-relaxed">
                O botão <b>Salvar</b> (no topo) grava direto no GitHub — quem tiver o link vê na hora, em ~1 minuto.
                Com o <b>Auto-salvar ligado</b>, cada alteração é enviada sozinha. O token abaixo é a chave que autoriza isso.
              </p>

              <SectionBox title="1. Publicar direto pelo GitHub (global)">
                <p className="text-[11px] text-muted-foreground">
                  Informe um token pessoal do GitHub com permissão de conteúdo do repositório. Nada é enviado a terceiros.
                </p>
                <TextField label="Token (PAT)" value={gh.token} onChange={(v) => { const n = { ...gh, token: v }; setGh(n); saveGhPublish(n); }} />
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="Usuário/Org" value={gh.owner} onChange={(v) => { const n = { ...gh, owner: v }; setGh(n); saveGhPublish(n); }} />
                  <TextField label="Repositório" value={gh.repo} onChange={(v) => { const n = { ...gh, repo: v }; setGh(n); saveGhPublish(n); }} />
                  <TextField label="Arquivo" value={gh.path} onChange={(v) => { const n = { ...gh, path: v }; setGh(n); saveGhPublish(n); }} />
                  <TextField label="Branch" value={gh.branch} onChange={(v) => { const n = { ...gh, branch: v }; setGh(n); saveGhPublish(n); }} />
                </div>
                <button onClick={() => void saveToGithub(false)} disabled={saving} className="w-full py-3 rounded-2xl neuo-pressable text-portfolio-primary font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                  <Cloud size={16} /> {saving ? "Salvando..." : "Salvar no GitHub Pages"}
                </button>
                <a
                  href={`https://github.com/${gh.owner}/${gh.repo}/blob/${gh.branch}/${gh.path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-portfolio-secondary inline-flex items-center gap-1"
                >
                  <ExternalLink size={12} /> Ver arquivo publicado
                </a>
              </SectionBox>

              <SectionBox title="2. Baixar o arquivo (manual)">
                <button onClick={exportJson} className="w-full py-3 rounded-2xl neuo-pressable text-portfolio-secondary font-bold inline-flex items-center justify-center gap-2">
                  <Download size={16} /> Baixar portfolio.json
                </button>
                <p className="text-[11px] text-muted-foreground">
                  Depois, substitua <code>public/content/portfolio.json</code> e faça o commit.
                </p>
              </SectionBox>

              <SectionBox title="Segurança — trocar login/senha (vale em qualquer navegador)">
                <p className="text-[11px] text-muted-foreground">
                  As credenciais ficam guardadas no repositório (só o hash da senha). Assim o login funciona em qualquer
                  navegador e dispositivo. Ao salvar, nada muda no seu acesso atual até a próxima vez que entrar.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextField label="Usuário" value={credsUser} onChange={setCredsUser} />
                  <TextField
                    label="Nova senha"
                    value={newPass}
                    onChange={setNewPass}
                    placeholder="deixe em branco para manter"
                  />
                </div>
                <TextField
                  label="Dica de senha (aparece na tela de login)"
                  value={hint}
                  onChange={updateHint}
                />
                <p className="text-[11px] text-muted-foreground">
                  Deixe vazio para não mostrar dica. Não escreva a senha aqui — use algo que só você entenda.
                </p>
                <button
                  onClick={() => void saveCredentials()}
                  disabled={saving}
                  className="w-full py-3 rounded-2xl neuo-pressable text-portfolio-primary font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <KeyRound size={16} /> {saving ? "Salvando..." : "Salvar credenciais no repositório"}
                </button>
                {isDefaultPw ? (
                  <p className="text-[11px] text-portfolio-primary inline-flex items-center gap-1.5">
                    <AlertTriangle size={12} /> Você ainda está no login/senha padrão.
                  </p>
                ) : (
                  <p className="text-[11px] text-portfolio-secondary inline-flex items-center gap-1.5">
                    <Save size={12} /> Credenciais personalizadas salvas no repositório.
                  </p>
                )}
              </SectionBox>

              <SectionBox title="Rascunho local">
                <button onClick={resetDraft} className="w-full py-3 rounded-2xl neuo-pressable text-portfolio-red font-bold inline-flex items-center justify-center gap-2">
                  <RotateCcw size={16} /> Descartar rascunho local
                </button>
              </SectionBox>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AddButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <button onClick={onClick} className="w-full py-3 rounded-2xl neuo-pressable text-portfolio-primary font-bold inline-flex items-center justify-center gap-2">
    <Plus size={16} /> {label}
  </button>
);

const SectionBox = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl neuo-flat p-4 space-y-3">
    <h3 className="text-sm font-bold text-portfolio-primary">{title}</h3>
    {children}
  </div>
);

const Row = ({
  children,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onRemove,
}: {
  children: React.ReactNode;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDragEnd: () => void;
  onRemove: () => void;
}) => (
  <div
    draggable
    onDragStart={onDragStart}
    onDragEnter={onDragEnter}
    onDragEnd={onDragEnd}
    onDragOver={(e) => e.preventDefault()}
    className="rounded-2xl neuo-flat p-4 flex gap-3"
  >
    <div className="flex flex-col items-center gap-2 flex-none pt-1">
      <span className="cursor-grab active:cursor-grabbing text-muted-foreground" title="Arraste para reordenar">
        <GripVertical size={18} />
      </span>
      <button onClick={onRemove} className="p-1.5 rounded-lg neuo-pressable text-portfolio-red" title="Remover">
        <Trash2 size={14} />
      </button>
    </div>
    <div className="flex-1 min-w-0 space-y-3">{children}</div>
  </div>
);

export default AdminPanel;
