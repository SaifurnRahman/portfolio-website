import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router';
import data from '../data/portfolio.json';
import { Icon } from '../data/icons';
import ThemeToggle from './ui/ThemeToggle';
import ModeSwitch from './ui/ModeSwitch';
import Logo from './ui/Logo';
import LocalTime from './ui/LocalTime';
import Magnetic from './ui/Magnetic';
import { navHref, isCurrent } from '../lib/navHref';

const { studio, navLinks, socials, contact } = data;

// All internal links go through the router. Hash links ("/#about") work from any page:
// Root's HashScroller scrolls to the section once the page has rendered.
export const NavLink = ({ href, children, ...props }) =>
  href.startsWith('http') ? <a href={href} {...props}>{children}</a> : <Link to={href} {...props}>{children}</Link>;

const Navbar = () => {
  const { pathname } = useLocation();
  const isActive = (href) => isCurrent(href, pathname); // e.g. "Studio" on /studio
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll and allow Escape while the menu is open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <>
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-bg/75 backdrop-blur-xl border-b border-line' : 'border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" aria-label="SaifurHub home" className="flex items-center -ml-2" onClick={() => setIsOpen(false)}>
            <Logo className="h-10 sm:h-12" />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                href={navHref(link, pathname)}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`text-sm hover:text-fg transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-px after:bg-accent hover:after:w-full after:transition-all ${
                  isActive(link.href) ? 'text-fg after:w-full' : 'text-muted after:w-0'
                }`}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ModeSwitch />
            <ThemeToggle />
            <Magnetic>
              <a
                href={pathname === '/studio' ? '#free-mockup' : pathname === '/' ? '#contact' : '/contact'}
                className="hidden md:inline-flex items-center px-5 h-10 rounded-full bg-accent text-white text-sm font-semibold hover:brightness-110 transition whitespace-nowrap"
              >
                {pathname === '/studio' ? 'Get a free mockup' : 'Start a project'}
              </a>
            </Magnetic>
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label="Toggle menu"
              className="lg:hidden inline-flex items-center justify-center gap-2 w-10 sm:w-auto sm:px-4 h-10 rounded-full border border-line text-sm text-fg hover:border-accent/60 transition-colors"
            >
              <span className="hidden sm:inline">{isOpen ? 'Close' : 'Menu'}</span>
              <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="text-lg leading-none">+</motion.span>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Full-screen menu (mobile / tablet) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 bg-bg pt-24 pb-8 px-6 sm:px-10 flex flex-col justify-between overflow-y-auto lg:hidden"
          >
            <div>
            <ModeSwitch size="full" className="mb-6 w-fit" onNavigate={() => setIsOpen(false)} />
            <ul className="space-y-1">
              {navLinks.map((link, index) => (
                <motion.li
                  key={link.name}
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + index * 0.05 }}
                >
                  <NavLink
                    href={navHref(link, pathname)}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    className="group flex items-baseline gap-4 py-2 border-b border-line"
                  >
                    <span className="font-mono text-xs text-faint group-hover:text-accent">0{index + 1}</span>
                    <span className={`font-display text-5xl sm:text-6xl group-hover:italic group-hover:text-accent transition-all ${isActive(link.href) ? 'italic text-accent' : 'text-fg'}`}>
                      {link.name}
                    </span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="pt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm"
            >
              <div className="space-y-2">
                <p className="label">Say hello</p>
                <a href={`mailto:${contact.email}`} className="text-fg hover:text-accent break-all">{contact.email}</a>
                <p className="text-muted">
                  {studio.location} · <LocalTime timeZone={studio.timezone} />
                </p>
              </div>
              <div className="space-y-2">
                <p className="label">Socials</p>
                <div className="flex flex-wrap gap-2">
                  {socials.filter((x) => x.url && x.url !== '#' && !(pathname === '/studio' && /instagram/i.test(x.platform))).map((s) => (
                    <a
                      key={s.platform}
                      href={s.url}
                      title={s.platform}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-muted hover:text-accent hover:border-accent/60 transition-colors"
                    >
                      <Icon name={s.icon} size={14} />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
