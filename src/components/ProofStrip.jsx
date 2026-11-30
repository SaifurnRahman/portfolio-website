import React from 'react';
import { motion } from 'framer-motion';
import { HiArrowUpRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';

const { proof } = data;

// Numbers right under the reel, so trust comes before the pitch.
const ProofStrip = () => (
  <section aria-label="Track record" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
    <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-line">
      {proof.stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: i * 0.08 }}
          className={`pt-6 pb-6 lg:pb-0 ${i % 2 ? 'pl-5 border-l border-line' : ''} ${i > 1 ? 'border-t lg:border-t-0 border-line' : ''} ${i === 2 ? 'lg:pl-5 lg:border-l' : ''}`}
        >
          <p className="font-display text-5xl sm:text-6xl text-fg leading-none">{s.value}</p>
          <p className="mt-2 text-sm text-muted">{s.label}</p>
        </motion.div>
      ))}
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
      <p className="text-muted">{proof.regions}</p>
      <a
        href={proof.platform.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-1.5 text-fg hover:text-accent transition-colors"
      >
        {proof.platform.label}
        <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </a>
    </div>
  </section>
);

export default ProofStrip;
