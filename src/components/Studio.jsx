import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import { Icon } from '../data/icons';

const { founder, team, socials } = data;
const ease = [0.22, 1, 0.36, 1];
const linkedin = socials.find((s) => s.platform === 'LinkedIn');

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, delay, ease },
});

const Photo = ({ className = '' }) => (
  <div className={`relative aspect-[4/5] rounded-[1.75rem] overflow-hidden border border-line bg-gradient-to-b from-card to-accent/20 ${className}`}>
    <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_at_bottom,var(--glow),transparent_70%)]" />
    <img
      src={founder.photo}
      alt={founder.name}
      loading="lazy"
      className="absolute inset-x-0 bottom-0 w-full h-auto object-contain object-bottom"
    />
  </div>
);

const Kicker = () => (
  <div className="flex items-center gap-3">
    <span className="h-px w-8 bg-accent" />
    <span className="label !text-accent">{founder.title}</span>
  </div>
);

// Who you work with: the founder up front, the team beside him.
// variant "full"  → the /about page (bio, credentials, team)
// variant "teaser"→ a short block on the homepage and /studio that links to /about
const Studio = ({ variant = 'full', bio }) => {
  if (variant === 'teaser') {
    return (
      <section id="about" className="relative py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp()}
            className="grid grid-cols-1 sm:grid-cols-12 gap-8 sm:gap-12 items-center rounded-[1.75rem] border border-line bg-card/60 p-6 sm:p-10"
          >
            <Photo className="sm:col-span-4 lg:col-span-3 w-full max-w-[220px] sm:max-w-none" />
            <div className="sm:col-span-8 lg:col-span-9 space-y-5">
              <Kicker />
              <h2 className="font-display text-4xl sm:text-6xl leading-[0.95] tracking-tight text-fg">
                Meet Saif <em className="text-accent">&amp; the team.</em>
              </h2>
              <p className="text-muted text-lg leading-relaxed max-w-2xl">{bio || founder.teaserHome}</p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-sm font-semibold text-fg hover:border-accent/60 transition-colors"
                >
                  About us
                  <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <div className="flex -space-x-2" aria-hidden="true">
                  {team.map((m) => (
                    <span key={m.name} className="w-9 h-9 rounded-full border-2 border-bg bg-accent/15 text-accent flex items-center justify-center overflow-hidden">
                      {m.image ? <img src={m.image} alt="" className="w-full h-full object-cover" /> : <Icon name={m.icon} size={13} />}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-muted">+ {team.length} specialists</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section id="founder" className="relative py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <motion.div {...fadeUp()} className="lg:col-span-4">
            <Photo className="max-w-sm mx-auto lg:mx-0" />
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="lg:col-span-8 space-y-6">
            <Kicker />
            <h2 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight text-fg">{founder.name}</h2>
            <p className="text-muted text-lg leading-relaxed max-w-2xl">{bio || founder.aboutBio}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 rounded-[1.25rem] border border-line overflow-hidden">
              {founder.credentials.map((c, i) => (
                <div key={c.title} className={`p-5 bg-card/60 ${i ? 'border-t sm:border-t-0 sm:border-l border-line' : ''}`}>
                  <p className="font-display text-2xl text-fg leading-tight">{c.title}</p>
                  <p className="mt-1 text-sm text-muted">{c.text}</p>
                </div>
              ))}
            </div>

            {linkedin && (
              <div className="pt-2">
                <a
                  href={linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-sm text-fg hover:border-accent/60 transition-colors"
                >
                  <Icon name={linkedin.icon} size={13} /> LinkedIn
                  <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            )}
          </motion.div>
        </div>

        {/* The team */}
        <div id="team" className="space-y-6 scroll-mt-24">
          <p className="label">The team behind the work</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {team.map((m, i) => (
              <motion.div
                key={m.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className="flex gap-4 p-5 rounded-[1.25rem] border border-line bg-card/60"
              >
                <span className="shrink-0 w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center overflow-hidden">
                  {m.image ? <img src={m.image} alt={m.name} className="w-full h-full object-cover" /> : <Icon name={m.icon} size={18} />}
                </span>
                <div>
                  <p className="font-semibold text-fg">{m.name}</p>
                  <p className="text-xs text-accent">{m.role}</p>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{m.description}</p>
                  {m.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.tags.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-full border border-line text-[11px] text-muted">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Studio;
