import React from 'react';
import { motion } from 'framer-motion';
import { HiArrowUpRight, HiArrowDown } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import Magnetic from './ui/Magnetic';

const { hero, studio } = data;
const ease = [0.22, 1, 0.36, 1];

// Minimal hero: one promise, two actions. The showreel below carries the visuals.
const Hero = () => (
  <section className="relative pt-16 sm:pt-28 pb-12 sm:pb-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
        className="flex flex-wrap items-center gap-3"
      >
        {studio.available && (
          <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-line text-xs text-muted">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
              <span className="relative w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            {studio.availability}
          </span>
        )}
        <span className="label">{hero.eyebrow}</span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease }}
        className="mt-8 font-display text-[clamp(2.4rem,12.5vw,8.5rem)] leading-[0.95] tracking-tight text-fg max-w-6xl"
      >
        {/* One h1, three lines. Line 1 is a sans lead-in (Manrope Medium, ~80% of line 2's width); line 2 is orange;
            lines 2 and 3 stay whole so no word is orphaned. */}
        <span className="block w-fit font-sans font-medium tracking-[-0.02em] text-[0.465em] leading-[1.1] mb-[0.15em]">
          {hero.lines[0]}
        </span>
        <span className="block whitespace-nowrap text-accent">{hero.lines[1]}</span>
        <span className="block whitespace-nowrap">
          {hero.lines[2]} <em>{hero.accent}</em>
        </span>
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease }}
        className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
      >
        <p className="text-muted text-lg sm:text-xl leading-relaxed max-w-xl">{hero.sub}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Magnetic>
            <a
              href={hero.primary.href}
              className="group inline-flex items-center gap-2 h-13 px-7 py-4 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-shadow"
            >
              {hero.primary.label}
              <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </Magnetic>
          <a
            href={hero.secondary.href}
            className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors"
          >
            {hero.secondary.label}
            <HiArrowDown className="group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>
      </motion.div>
    </div>
  </section>
);

export default Hero;
