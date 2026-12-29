import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Github, Linkedin } from 'lucide-react';
import type { PortfolioContent } from '../lib/portfolio';
import { UI, useLang } from '../lib/i18n';

interface ContactSectionProps {
  profile: PortfolioContent['profile'];
  contact: PortfolioContent['contact'];
}

const ContactSection = ({ profile, contact }: ContactSectionProps) => {
  const lang = useLang();
  const t = UI[lang];
  const contacts = [
    {
      icon: Mail,
      label: 'Email',
      value: profile.email,
      href: `mailto:${profile.email}`,
      color: 'text-portfolio-primary',
    },
    {
      icon: Phone,
      label: 'WhatsApp',
      value: profile.phone,
      href: profile.phoneHref,
      color: 'text-portfolio-green',
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: t.contact.connect,
      href: profile.linkedin,
      color: 'text-portfolio-secondary',
    },
    {
      icon: Github,
      label: 'GitHub',
      value: t.contact.seeProjects,
      href: profile.github,
      color: 'text-foreground',
    },
  ];

  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-portfolio-secondary mb-4">
            {contact.eyebrow}
          </p>
          <h2 className="text-4xl md:text-5xl font-black mb-4 portfolio-text-gradient">
            {contact.title}
          </h2>
          <p className="text-base text-muted-foreground max-w-xl mx-auto">
            {contact.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {contacts.map((c, i) => (
            <motion.a
              key={c.label}
              href={c.href}
              target={c.href?.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="neuo-flat rounded-3xl p-6 text-center block"
            >
              <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl neuo-inset-sm flex items-center justify-center ${c.color}`}>
                <c.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-foreground mb-1">{c.label}</h3>
              <p className="text-xs text-muted-foreground break-all">{c.value}</p>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-14"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-full neuo-inset-sm text-sm text-muted-foreground mb-4">
            <MapPin className="w-4 h-4 text-portfolio-primary" />
            {profile.location}
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {profile.name} · {profile.brand} · {t.contact.rights}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
