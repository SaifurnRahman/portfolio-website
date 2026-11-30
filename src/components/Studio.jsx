import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import { Icon } from '../data/icons';

const { founder, team, socials, proof } = data;
const ease = [0.22, 1, 0.36, 1];
const linkedin = socials.find((s) => s.platform === 'LinkedIn');

// Who you work with: the founder up front, the team beside him.
const Studio = () => (
  <section id="studio" className="relative py-16 sm:py-28 scroll-mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
          className="lg:col-span-4"
        >
          <div className="relative max-w-sm mx-auto lg:mx-0 aspect-[4/5] rounded-[1.75rem] overflow-hidden border border-line bg-gradient-to-b from-card to-accent/20">
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_at_bottom,var(--glow),transparent_70%)]" />
            <img
              src={founder.photo}
              alt={founder.name}
              loading="lazy"
              className="absolute inset-x-0 bottom-0 w-full h-auto object-contain object-bottom"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1, ease }}
          className="lg:col-span-8 space-y-6"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-accent" />
            <span className="label !text-accent">{founder.title}</span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight text-fg">{founder.name}</h2>
          <p className="text-muted text-lg leading-relaxed max-w-2xl">{founder.studioBio}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 rounded-[1.25rem] border border-line overflow-hidden">
            {founder.credentials.map((c, i) => (
              <div key={c.title} className={`p-5 bg-card/60 ${i ? 'border-t sm:border-t-0 sm:border-l border-line' : ''}`}>
                <p className="font-display text-2xl text-fg leading-tight">{c.title}</p>
                <p className="mt-1 text-sm text-muted">{c.text}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {linkedin && (
              <a
                href={linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-sm text-fg hover:border-accent/60 transition-colors"
              >
                <Icon name={linkedin.icon} size={13} /> LinkedIn
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}
            <a
              href={proof.platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-sm text-fg hover:border-accent/60 transition-colors"
            >
              Fiverr profile
              <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>
      </div>

      {/* The team */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="label">The team behind the work</p>
          <Link to="/team" className="text-sm text-muted hover:text-accent transition-colors">Meet the team →</Link>
        </div>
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
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Studio;
