import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

import SkillCard from '../components/SkillCard';
import ExperienceTimeline from '../components/ExperienceTimeline';
import ProjectCard from '../components/ProjectCard';
import ContactSection from '../components/ContactSection';
import Navigation from '../components/Navigation';
import AdminPanel from '../components/AdminPanel';
import Curriculo from './Curriculo';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import corelabsLogo from '../assets/corelabs-logo.png';
import { resolveImage } from '../lib/assets';
import {
  fallbackPortfolio,
  fetchPublishedPortfolio,
  loadDraft,
  localize,
  publicUrl,
} from '../lib/portfolio';
import type { PortfolioContent } from '../lib/portfolio';
import { UI, useLang } from '../lib/i18n';
import {
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  Layers,
  Zap,
  Rocket,
  Star,
  Download,
  ArrowDown,
  Briefcase,
  GraduationCap,
  Languages as LanguagesIcon,
  Settings,
  Award,
} from 'lucide-react';

const Index = () => {
  const [content, setContent] = useState<PortfolioContent>(() => loadDraft() ?? fallbackPortfolio);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showCv, setShowCv] = useState(() => window.location.hash === '#curriculo');

  const [heroRef, heroInView] = useInView({ threshold: 0.2, triggerOnce: true });
  const [skillsRef, skillsInView] = useInView({ threshold: 0.15, triggerOnce: true });
  const [experienceRef, experienceInView] = useInView({ threshold: 0.15, triggerOnce: true });

  // Carrega o conteúdo publicado; o rascunho local (painel) tem prioridade.
  useEffect(() => {
    let active = true;
    (async () => {
      const published = await fetchPublishedPortfolio();
      if (!active) return;
      const draft = loadDraft();
      if (draft) {
        setContent(draft);
      } else if (published) {
        setContent(published);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Abre o painel via #admin na URL
  useEffect(() => {
    const check = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  // Alterna para o currículo via #curriculo (link do botão "Currículo completo").
  useEffect(() => {
    const onHash = () => setShowCv(window.location.hash === '#curriculo');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const p = content.profile;
  const lang = useLang();
  const t = UI[lang];
  const view = localize(content, lang);
  const vp = view.profile;
  const initials = p.name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Abre o currículo em uma nova aba. O currículo é uma página React que
  // lê do portfolio.json e já respeita o idioma atual (PT/EN).
  const downloadCV = () => {
    window.open(`${publicUrl('')}#curriculo`, '_blank', 'noopener,noreferrer');
  };

  const socials = [
    { Icon: Github, href: p.github, color: 'text-foreground' },
    { Icon: Linkedin, href: p.linkedin, color: 'text-portfolio-secondary' },
    { Icon: Mail, href: `mailto:${p.email}`, color: 'text-portfolio-primary' },
  ].filter((s) => s.href);

  // Currículo é renderizado na mesma página quando a URL traz #curriculo.
  if (showCv) return <Curriculo />;

  return (
    <div className="min-h-screen" style={{ background: 'var(--neuo-bg)' }}>
      <Navigation />

      {/* HERO */}
      <section id="home" ref={heroRef} className="min-h-screen flex items-center justify-center relative overflow-hidden pt-28 pb-16">
        <div className="container mx-auto px-6 z-10 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={heroInView ? { scale: 1, opacity: 1 } : {}}
              transition={{ duration: 1, delay: 0.1 }}
              className="flex justify-center mb-8"
            >
              <div className="w-40 h-40 md:w-44 md:h-44 rounded-full neuo-flat-lg p-3 flex items-center justify-center">
                <div className="w-full h-full rounded-full neuo-inset p-2">
                  <Avatar className="w-full h-full">
                    <AvatarImage src={resolveImage(p.photo)} alt={p.name} className="object-cover" />
                    <AvatarFallback className="text-3xl font-black bg-transparent text-portfolio-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={heroInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="inline-flex items-center justify-center gap-3 mb-4"
            >
              <img src={corelabsLogo} alt={p.brand} className="w-8 h-8 rounded-xl object-contain" />
              <p className="text-xs uppercase tracking-[0.5em] text-portfolio-secondary">{p.brand}</p>
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl md:text-7xl font-black mb-4 portfolio-text-gradient neon-glow tracking-tight break-words"
              initial={{ y: 20, opacity: 0 }}
              animate={heroInView ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.9, delay: 0.35 }}
            >
              {p.name}
            </motion.h1>

            {p.showNameNote && p.nameNote && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={heroInView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="text-xs md:text-sm text-muted-foreground mb-5 max-w-2xl mx-auto"
              >
                {p.nameNote}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl neuo-inset-sm mb-6 max-w-full"
            >
              <Layers className="w-5 h-5 text-portfolio-secondary flex-none" />
              <span className="text-sm md:text-lg text-foreground font-mono font-semibold text-balance">{vp.role}</span>
              <Rocket className="w-5 h-5 text-portfolio-primary flex-none" />
            </motion.div>

            <motion.p
              className="text-base md:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={heroInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              {vp.summary}
            </motion.p>

            {/* Destaques */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex flex-wrap justify-center gap-2.5 mb-9"
            >
              {view.highlights.map((h) => (
                <div key={h.id} className="px-4 py-2 rounded-2xl neuo-flat-sm text-left">
                  <div className="text-sm font-bold text-portfolio-primary leading-none">{h.label}</div>
                  {h.detail && <div className="text-[10px] text-muted-foreground mt-1">{h.detail}</div>}
                </div>
              ))}
            </motion.div>

            {/* Botões */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-9"
            >
              {p.showCv && (
                <button
                  onClick={downloadCV}
                  className="px-7 py-4 rounded-2xl neuo-pressable text-portfolio-primary font-bold inline-flex items-center justify-center gap-3 group"
                >
                  <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                  {vp.cvLabel}
                </button>
              )}
              <button
                onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-7 py-4 rounded-2xl neuo-pressable text-portfolio-secondary font-bold inline-flex items-center justify-center gap-3 group"
              >
                <Briefcase className="w-5 h-5 group-hover:rotate-6 transition-transform" />
                {t.hero.viewProjects}
              </button>
            </motion.div>

            {/* Redes */}
            <motion.div
              className="flex justify-center gap-4 mb-9"
              initial={{ opacity: 0 }}
              animate={heroInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              {socials.map(({ Icon, href, color }, i) => (
                <motion.a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={{ scale: 0.92 }}
                  className={`p-4 rounded-2xl neuo-pressable ${color}`}
                >
                  <Icon size={22} />
                </motion.a>
              ))}
            </motion.div>

            <motion.div
              className="inline-flex flex-wrap items-center justify-center gap-4 sm:gap-6 px-6 py-4 rounded-2xl neuo-inset-sm text-sm text-muted-foreground"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={heroInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 1 }}
            >
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-portfolio-primary" />
                {vp.location}
              </div>
              <div className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-portfolio-secondary" />
                {vp.phone}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={heroInView ? { opacity: 1 } : {}}
              transition={{ duration: 1, delay: 1.3 }}
              className="mt-12 flex justify-center"
            >
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="w-12 h-12 rounded-full neuo-flat-sm flex items-center justify-center text-portfolio-primary"
              >
                <ArrowDown size={18} />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* HABILIDADES */}
      <section id="skills" ref={skillsRef} className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={skillsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-14"
          >
            <div className="flex items-center justify-center mb-6">
              <Layers className="w-8 h-8 text-portfolio-primary mr-3" />
              <h2 className="text-3xl md:text-5xl font-bold portfolio-text-gradient text-center">
                {view.skillsIntro.title}
              </h2>
              <Zap className="w-8 h-8 text-portfolio-accent ml-3 animate-pulse" />
            </div>
            <p className="text-base md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {view.skillsIntro.subtitle}
            </p>
            {view.skillsIntro.badges?.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mt-5">
                {view.skillsIntro.badges.map((b) => (
                  <span key={b} className="px-4 py-1.5 rounded-full text-xs font-semibold text-portfolio-secondary neuo-inset-sm">
                    {b}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {view.skills.map((skill, index) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 50, rotateY: 180 }}
                animate={skillsInView ? { opacity: 1, y: 0, rotateY: 0 } : {}}
                transition={{ duration: 0.8, delay: Math.min(index * 0.08, 0.6) }}
                whileHover={{ scale: 1.02 }}
              >
                <SkillCard skill={skill} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIÊNCIA */}
      <section id="experience" ref={experienceRef} className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={experienceInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <div className="flex items-center justify-center mb-6">
              <Briefcase className="w-8 h-8 text-portfolio-secondary mr-3" />
              <h2 className="text-3xl md:text-5xl font-bold portfolio-text-gradient text-center">
                {view.experienceIntro.title}
              </h2>
            </div>
            <p className="text-base md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {view.experienceIntro.subtitle}
            </p>
          </motion.div>

          <ExperienceTimeline experiences={view.experiences} inView={experienceInView} />
        </div>
      </section>

      {/* PROJETOS */}
      <section id="projects" className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="flex items-center justify-center mb-6">
              <Rocket className="w-8 h-8 text-portfolio-orange mr-3 animate-bounce" />
              <h2 className="text-3xl md:text-5xl font-bold portfolio-text-gradient text-center">
                {view.projectsIntro.title}
              </h2>
              <Star className="w-8 h-8 text-portfolio-accent ml-3 animate-pulse" />
            </div>
            <p className="text-base md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {view.projectsIntro.subtitle}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {view.projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: Math.min(index * 0.08, 0.5) }}
                viewport={{ once: true }}
                className="relative"
              >
                {project.featured && (
                  <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full neuo-flat-sm flex items-center justify-center text-portfolio-primary z-10">
                    <Star className="w-4 h-4" />
                  </div>
                )}
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FORMAÇÃO E IDIOMAS */}
      {(view.education.length > 0 || view.languages.length > 0) && (
        <section className="py-24">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {view.education.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  viewport={{ once: true }}
                  className="neuo-flat rounded-3xl p-7"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <GraduationCap className="w-7 h-7 text-portfolio-primary" />
                    <h3 className="text-xl font-bold text-foreground">{t.sections.education}</h3>
                  </div>
                  <div className="space-y-5">
                    {view.education.map((e) => (
                      <div key={e.id} className="border-l-2 border-portfolio-primary/40 pl-4">
                        <div className="font-semibold text-foreground">{e.title}</div>
                        <div className="text-sm text-muted-foreground">{e.place}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {view.languages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  viewport={{ once: true }}
                  className="neuo-flat rounded-3xl p-7"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <LanguagesIcon className="w-7 h-7 text-portfolio-secondary" />
                    <h3 className="text-xl font-bold text-foreground">{t.sections.languages}</h3>
                  </div>
                  <div className="space-y-4">
                    {view.languages.map((l) => (
                      <div key={l.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-semibold text-foreground">{l.label}</span>
                          <span className="text-xs font-semibold text-portfolio-secondary neuo-inset-sm px-3 py-1 rounded-full">
                            {l.level}
                          </span>
                        </div>
                        {l.detail && <p className="text-xs text-muted-foreground leading-relaxed">{l.detail}</p>}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                    <Award className="w-4 h-4 text-portfolio-green" />
                    {t.sections.learning}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CONTATO */}
      <div id="contact">
        <ContactSection profile={vp} contact={view.contact} />
      </div>

      {/* RODAPÉ / ACESSO ADMIN */}
      <footer className="pb-10">
        <div className="container mx-auto px-6 flex flex-col items-center gap-3">
          <button
            onClick={() => setAdminOpen(true)}
            className="text-[11px] text-muted-foreground hover:text-portfolio-primary inline-flex items-center gap-1.5 neuo-pressable px-4 py-2 rounded-xl"
          >
            <Settings size={12} /> {t.hero.adminPanel}
          </button>
        </div>
      </footer>

      {adminOpen && (
        <AdminPanel content={content} onChange={setContent} onClose={() => setAdminOpen(false)} />
      )}
    </div>
  );
};

export default Index;
