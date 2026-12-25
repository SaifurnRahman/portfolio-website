import React from 'react';
import { motion } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi2';
import { Link } from 'react-router';
import data from '../data/portfolio.json';
import { useSpotlight } from '../lib/motion';
import SectionHeading from './ui/SectionHeading';

const { offer, alsoFor } = data;
const pad = (n) => String(n).padStart(2, '0');

const Services = () => {
  const spot = useSpotlight();
  return (
  <section id="services" className="relative py-16 sm:py-28 scroll-mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      <SectionHeading
        index="02"
        label="Services"
        title="Everything a brand needs to"
        accent="launch."
        intro="Take one service or all three. They're built to work together, so your logo, store and content look like one brand."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-line">
        {offer.map((s, i) => (
          <motion.article
            key={s.title}
            {...spot}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className={`spot py-10 lg:px-8 first:lg:pl-0 last:lg:pr-0 flex flex-col gap-6 ${i ? 'border-t lg:border-t-0 lg:border-l border-line' : ''}`}
          >
            <span className="font-mono text-xs text-accent">{pad(i + 1)}</span>
            <div className="space-y-2">
              <h3 className="font-display text-4xl text-fg leading-none">{s.title}</h3>
              <p className="text-muted">{s.promise}</p>
            </div>
            <ul className="space-y-2 text-sm text-fg">
              {s.deliverables.map((d) => (
                <li key={d} className="flex gap-3">
                  <span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" />
                  {d}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-5 border-t border-line text-sm text-muted">
              <span className="label block mb-1">Best for</span>
              {s.bestFor}
            </p>
          </motion.article>
        ))}
      </div>

      {/* Open door for brands outside fashion */}
      <div className="rounded-[1.75rem] border border-dashed border-line p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="font-display text-3xl text-fg">{alsoFor.title}</p>
          <p className="text-muted mt-1">{alsoFor.text}</p>
        </div>
        <Link
          to={alsoFor.cta.href}
          className="group shrink-0 inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-sm font-semibold text-fg hover:border-accent/60 hover:text-accent transition-colors"
        >
          {alsoFor.cta.label}
          <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  </section>
);
};

export default Services;
