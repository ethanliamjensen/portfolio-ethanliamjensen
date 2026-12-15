import { motion } from 'framer-motion';
import { ExternalLink, Github, Lock } from 'lucide-react';
import { resolveImage } from '../lib/assets';
import { UI, useLang } from '../lib/i18n';

interface Project {
  title: string;
  description: string;
  technologies: string[];
  image: string;
  link: string;
  isPrivate?: boolean;
  githubLink?: string;
}

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const lang = useLang();
  const t = UI[lang];
  const isPrivate = project.isPrivate === true;
  const hasLink = !isPrivate && project.link && project.link !== '#';
  const githubHref = isPrivate ? undefined : project.githubLink || undefined;
  const imgSrc = resolveImage(project.image);
  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="neuo-flat rounded-3xl p-4 h-full flex flex-col"
    >
      <div className="relative rounded-2xl overflow-hidden neuo-inset-sm p-2">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={project.title}
            loading="lazy"
            className="w-full h-44 object-cover rounded-xl transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="w-full h-44 rounded-xl flex items-center justify-center text-muted-foreground text-sm">
            {project.title}
          </div>
        )}
      </div>

      <div className="p-3 pt-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-foreground mb-2 tracking-tight">
          {project.title}
        </h3>
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-3 flex-1">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-portfolio-secondary neuo-inset-sm"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 5 && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-muted-foreground neuo-inset-sm">
              +{project.technologies.length - 5}
            </span>
          )}
        </div>

        <div className="flex gap-3 mt-auto">
          {isPrivate ? (
            <div className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl neuo-inset-sm text-xs font-bold text-muted-foreground cursor-default">
              <Lock size={14} />
              {t.project.privateProject}
            </div>
          ) : (
            <a
              href={hasLink ? project.link : undefined}
              target={hasLink ? '_blank' : undefined}
              rel="noopener noreferrer"
              aria-disabled={!hasLink}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold ${
                hasLink
                  ? 'neuo-pressable text-portfolio-primary'
                  : 'neuo-inset-sm text-muted-foreground cursor-not-allowed'
              }`}
            >
              <ExternalLink size={14} />
              {hasLink ? t.project.preview : t.project.soon}
            </a>
          )}
          {githubHref ? (
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl neuo-pressable text-foreground"
              aria-label="GitHub"
            >
              <Github size={16} />
            </a>
          ) : (
            <div
              className="p-2.5 rounded-xl neuo-inset-sm text-muted-foreground cursor-default"
              aria-label={t.project.privateCode}
              title={t.project.privateSource}
            >
              <Lock size={16} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
