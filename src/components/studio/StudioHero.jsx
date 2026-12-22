import React from 'react';
import { motion } from 'framer-motion';
import { HiArrowDown, HiArrowUpRight } from 'react-icons/hi2';
import { WordReveal } from './Reveal';
import Showreel from '../Showreel';
import Magnetic from '../ui/Magnetic';

const ease = [0.22, 1, 0.36, 1];

// Same layout as the homepage hero: the promise and two actions on top,
// the film below in its own frame (play/pause and sound controls).
const StudioHero = ({ hero, callHref }) => (
  <>
    <section id="studio-hero" className="relative pt-16 sm:pt-28 pb-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="font-sans text-[11px] font-bold uppercase tracking-[0.28em] text-accent"
        >
          {hero.label}
        </motion.p>
        <WordReveal
          as="h1"
          immediate
          delay={0.1}
          text={hero.title}
          accent={hero.accent}
          className="mt-6 max-w-6xl font-display text-[clamp(2.6rem,8vw,7rem)] leading-[1] tracking-tight text-fg"
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease }}
          className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
        >
          <div className="space-y-4 max-w-xl">
            <p className="text-muted text-lg sm:text-xl leading-relaxed">{hero.sub}</p>
            <p className="text-xs sm:text-sm text-faint">{hero.trust}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href={hero.primary.href}
                className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-bold shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-shadow"
              >
                {hero.primary.label}
                <HiArrowDown className="group-hover:translate-y-0.5 transition-transform" />
              </a>
            </Magnetic>
            <a
              href={callHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-bold hover:border-accent/60 transition-colors"
            >
              {hero.secondary.label}
              <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
    <Showreel reel={hero.reel} />
  </>
);

export default StudioHero;
