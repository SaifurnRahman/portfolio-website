import React from 'react';
import { motion } from 'framer-motion';
import { HiArrowUpRight, HiCheck } from 'react-icons/hi2';
import { Link } from 'react-router';
import data from '../data/portfolio.json';
import SectionHeading from './ui/SectionHeading';
import Focus from './ui/Focus';
import { useSpotlight } from '../lib/motion';
import { setPrefill } from '../lib/prefill';
import { track } from '../lib/track';

const { packages } = data;

// The three fashion packages: starting prices only, every quote is custom and negotiable.
export const PackageCards = ({ ctaHref = '#contact' }) => {
  const spot = useSpotlight();
  return (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
    {packages.items.map((p, i) => (
      <Focus key={p.name} className="h-full">
      <motion.article
        {...spot}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: i * 0.1 }}
        className={`spot h-full relative rounded-[1.75rem] border p-7 sm:p-8 flex flex-col gap-6 ${
          p.featured ? 'border-accent/60 bg-accent/[0.06]' : 'border-line bg-card/70'
        }`}
      >
        {p.featured && (
          <span className="absolute top-6 right-6 px-3 py-1 rounded-full bg-accent text-white text-[12px] font-semibold">Most chosen</span>
        )}
        <div className="space-y-2">
          <h3 className="font-display text-4xl text-fg">{p.name}</h3>
          <p className="text-sm text-muted">{p.for}</p>
        </div>
        <div className="pb-6 border-b border-line">
          <p className="label">Starting from</p>
          <p className="mt-1 font-display text-5xl text-fg leading-none">{p.from}</p>
          <p className="mt-2 text-xs text-muted">Flexible, based on your scope</p>
        </div>
        <ul className="space-y-3 text-sm text-fg">
          {p.includes.map((x) => (
            <li key={x} className="flex gap-3">
              <HiCheck className="text-accent shrink-0 mt-0.5" /> {x}
            </li>
          ))}
        </ul>
        <Link
          to={ctaHref}
          onClick={() => {
            // Carry the chosen package into the contact form message.
            setPrefill({
              from: 'package',
              projectType: p.name === 'Full Launch' ? 'Full launch' : undefined,
              message: `Package: ${p.name} (starting from ${p.from}).\n\n`,
            });
            track('Package quote pressed', { package: p.name });
          }}
          className={`group mt-auto inline-flex items-center justify-center gap-2 h-12 rounded-full text-sm font-semibold transition-colors ${
            p.featured ? 'bg-accent text-white' : 'border border-line text-fg hover:border-accent/60'
          }`}
        >
          Get a quote
          <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </motion.article>
      </Focus>
    ))}
  </div>
  );
};

// Packages show starting prices only; every project gets a custom, negotiable quote.
const PricingSection = ({ index = '05' }) => (
  <section id="packages" className="relative py-16 sm:py-28 scroll-mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      <SectionHeading index={index} label="Packages" title="Pick a starting" accent="point." intro={packages.note} />
      <PackageCards />
    </div>
  </section>
);

export default PricingSection;
