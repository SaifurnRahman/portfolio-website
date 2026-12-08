import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiCheck } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import { PackageCards } from '../components/PricingSection';
import PageHero from '../components/ui/PageHero';
import AudienceTabs, { useAudience } from '../components/ui/AudienceTabs';
import useSeo from '../lib/useSeo';

const { packagesPage: page, packages, studioPage } = data;

// Websites, apps and identities for other businesses: no fixed packages,
// every one gets its own quote.
const StudioQuotes = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
    {studioPage.services.map((s, i) => (
      <motion.article
        key={s.title}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: (i % 2) * 0.1 }}
        className="rounded-[1.75rem] border border-line bg-card/70 p-7 sm:p-8 flex flex-col gap-6"
      >
        <div className="space-y-2">
          <h3 className="font-display text-4xl text-fg leading-none">{s.title}</h3>
          <p className="text-sm text-muted">{s.promise}</p>
        </div>
        <div className="pb-6 border-b border-line">
          <p className="label !text-[0.6rem]">Pricing</p>
          <p className="mt-1 font-display text-4xl text-fg leading-none">Custom quote</p>
          <p className="mt-2 text-xs text-muted">Within 24 hours, based on your scope</p>
        </div>
        {s.items?.length > 0 && (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-fg">
            {s.items.map((x) => (
              <li key={x} className="flex gap-3">
                <HiCheck className="text-accent shrink-0 mt-0.5" /> {x}
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/contact?type=studio"
          className="group mt-auto inline-flex items-center justify-center gap-2 h-12 rounded-full border border-line text-sm font-semibold text-fg hover:border-accent/60 transition-colors"
        >
          Get a quote
          <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </motion.article>
    ))}
  </div>
);

const PackagesPage = () => {
  useSeo(page.seo);
  const [type, pick] = useAudience(page.filters);

  return (
    <section id="packages-page" className="relative pt-16 sm:pt-28 pb-16 sm:pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <PageHero
          label={page.label}
          title={page.title}
          accent={page.accent}
          sub={type === 'studio' ? page.studioNote : packages.note}
        />
        <AudienceTabs filters={page.filters} value={type} onChange={pick} label="Packages for" />
        {type === 'studio' ? <StudioQuotes /> : <PackageCards ctaHref="/contact" />}
      </div>
    </section>
  );
};

export default PackagesPage;
