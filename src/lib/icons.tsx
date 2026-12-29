import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Server,
  Coffee,
  Cpu,
  Terminal,
  Brain,
  Layers,
  Globe,
  Database,
  Smartphone,
  ShieldCheck,
  Cloud,
  FileCode2,
  Braces,
  Wrench,
} from "lucide-react";

/** Mapa de id de ícone (usado no portfolio.json) para ícone do lucide. */
export const SKILL_ICONS: Record<string, LucideIcon> = {
  ts: FileCode2,
  js: Braces,
  node: Server,
  java: Coffee,
  python: Terminal,
  cpp: Cpu,
  ai: Brain,
  legacy: Layers,
  web: Globe,
  sql: Database,
  mobile: Smartphone,
  security: ShieldCheck,
  cloud: Cloud,
  rma: Wrench,
};

export function getSkillIcon(id?: string): LucideIcon {
  return (id && SKILL_ICONS[id]) || Code2;
}
