import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiCheck } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import { PackageCards } from '../components/PricingSection';
import Focus from '../components/ui/Focus';
import { useSpotlight } from '../lib/motion';
import { setPrefill } from '../lib/prefill';
import PageHero from '../components/ui/PageHero';
import AudienceTabs, { useAudience } from '../components/ui/AudienceTabs';
import useSeo from '../lib/useSeo';

const { packagesPage: page, packages, studioPage } = data;

// Studio packages (speakers, creators, coaches, gyms): starting prices, same as /studio.
const StudioPackages = () => {
  const spot = useSpotlight();
  return (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
    {studioPage.packages.items.map((p, i) => (
      <Focus key={p.name} className="h-full">
      <motion.article
        {...spot}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: i * 0.1 }}
        className={`spot h-full relative rounded-[1.75rem] border p-7 sm:p-8 flex flex-col gap-6 ${p.featured ? 'border-accent bg-accent/[0.05]' : 'border-line bg-card/70'}`}
      >
        {p.featured && (
          <span className="absolute -top-3 left-7 px-3 py-1 rounded-full bg-accent text-white text-[12px] font-bold uppercase tracking-[0.12em]">Most popular</span>
        )}
        <div className="space-y-2">
          <h3 className="font-display text-4xl text-fg leading-none">{p.name}</h3>
          <p className="text-sm text-muted">{p.text}</p>
        </div>
        <div className="pb-6 border-b border-line">
          <p className="label">Starting from</p>
          <p className="mt-1 font-display text-5xl text-fg leading-none">
            {p.price}
            {p.unit && <span className="font-sans text-base text-muted ml-1">{p.unit}</span>}
          </p>
        </div>
        <ul className="space-y-3 text-sm text-fg">
          {p.points.map((x) => (
            <li key={x} className="flex gap-3">
              <HiCheck className="text-accent shrink-0 mt-0.5" /> {x}
            </li>
          ))}
        </ul>
        <Link
          to="/studio#free-mockup"
          onClick={() => setPrefill({ from: 'studio-package', message: `Package: ${p.name} (starting from ${p.price}${p.unit || ''}).` })}
          className={`group mt-auto inline-flex items-center justify-center gap-2 h-12 rounded-full text-sm font-semibold transition ${p.featured ? 'bg-accent text-white hover:brightness-110' : 'border border-line text-fg hover:border-accent/60'}`}
        >
          Get started
          <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </motion.article>
      </Focus>
    ))}
  </div>
  );
};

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
        {type === 'studio' ? <StudioPackages /> : <PackageCards ctaHref="/contact" />}
      </div>
    </section>
  );
};

export default PackagesPage;
