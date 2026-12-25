import React from 'react';
import { motion } from 'framer-motion';
import data from '../data/portfolio.json';
import { useCountUp } from '../lib/motion';

const { proof } = data;

// Numbers count up the first time they scroll into view.
const Stat = ({ value }) => {
  const [ref, text] = useCountUp(value);
  return (
    <p ref={ref} className="font-display text-5xl sm:text-6xl text-fg leading-none tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{text}</span>
    </p>
  );
};

// Numbers right under the reel, so trust comes before the pitch.
const ProofStrip = ({ stats = proof.stats, note = proof.regions }) => (
  <section aria-label="Track record" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
    <div className={`grid grid-cols-2 ${stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"} border-t border-line`}>
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: i * 0.08 }}
          className={`pt-6 pb-6 lg:pb-0 ${i % 2 ? 'pl-5 border-l border-line' : ''} ${i > 1 ? 'border-t lg:border-t-0 border-line' : ''} ${i === 2 ? 'lg:pl-5 lg:border-l' : ''}`}
        >
          <Stat value={s.value} />
          <p className="mt-2 text-sm text-muted">{s.label}</p>
        </motion.div>
      ))}
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
      <p className="text-muted">{note}</p>
    </div>
  </section>
);

export default ProofStrip;
