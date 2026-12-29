import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Languages } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import corelabsLogo from '../assets/corelabs-logo.png';
import { UI, toggleLang, useLang } from '../lib/i18n';

/** Botão de idioma: alterna o site inteiro entre português e inglês. */
const LanguageToggle = () => {
  const lang = useLang();
  const t = UI[lang];
  return (
    <motion.button
      onClick={toggleLang}
      whileTap={{ scale: 0.92 }}
      className="px-3 py-2.5 rounded-xl neuo-pressable text-portfolio-primary inline-flex items-center gap-1.5"
      aria-label={t.langButton}
      title={t.langButton}
    >
      <Languages size={18} />
      <span className="text-xs font-bold">{lang === 'pt' ? 'EN' : 'PT'}</span>
    </motion.button>
  );
};

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lang = useLang();
  const t = UI[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: t.nav.home, href: '#home' },
    { name: t.nav.skills, href: '#skills' },
    { name: t.nav.experience, href: '#experience' },
    { name: t.nav.projects, href: '#projects' },
    { name: t.nav.contact, href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-4 left-4 right-4 z-50 rounded-3xl transition-all duration-300 ${
        scrolled ? 'neuo-flat py-3' : 'py-4'
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between">
          <div className="w-11 h-11 rounded-2xl neuo-flat-sm flex items-center justify-center overflow-hidden">
            <img src={corelabsLogo} alt="CoreLabs Dev Nexus" className="w-9 h-9 object-contain" />
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-3">
            {navItems.map((item, index) => (
              <motion.button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-foreground neuo-pressable hover:text-portfolio-primary"
              >
                {item.name}
              </motion.button>
            ))}
            <LanguageToggle />
            <ThemeToggle />
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl neuo-pressable text-foreground"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="md:hidden mt-4"
          >
            <div className="flex flex-col gap-2 neuo-inset rounded-2xl p-3">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className="text-left px-4 py-2 rounded-xl text-sm font-semibold text-foreground neuo-pressable hover:text-portfolio-primary"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navigation;
