import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router';
import data from '../data/portfolio.json';
import { CaseCard } from '../components/Cases';
import FeaturedPair from '../components/FeaturedPair';
import Lightbox from '../components/ui/Lightbox';
import useSeo from '../lib/useSeo';
import { workDetailItem } from '../lib/workDetail';
import ReelGrid from '../components/ReelGrid';
import Projects from '../components/Projects';

const reelCount = data.studioPage.reels.items.length;
const { studioPage, workPage: page } = data;
// Lowtide is shown in the top projects, so its older brand card is left out of the grid
// (the brand page /work/lowtide is still there, linked from /work/lowtide-store).
const cases = data.cases.filter((c) => c.slug !== 'lowtide');
const ease = [0.22, 1, 0.36, 1];

// Words in a case's "what" list that make it web work as well as fashion work.
const WEB_WORDS = /website|web app|shopify|store|e-commerce/i;
const WEB_CATEGORIES = /e-commerce|healthcare|platform|website|web app/i;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// One list for both audiences: every fashion case, plus the studio projects
// that aren't already in it (e.g. websites for other industries).
const buildItems = () => {
  const items = cases.map((c) => ({
    ...c,
    groups: ['fashion', ...(c.what.some((w) => WEB_WORDS.test(w)) ? ['web'] : [])],
  }));
  const seen = new Set(cases.map((c) => norm(c.brand)));
  studioPage.work
    .filter((w) => !seen.has(norm(w.name)))
    .forEach((w) => {
      items.push({
        slug: norm(w.name),
        brand: w.name,
        niche: w.category,
        what: [w.category],
        line: w.line,
        cover: w.video ? { type: 'video', src: w.video, poster: w.image } : { type: 'image', src: w.image, alt: w.imageAlt },
        gallery: w.details ? [workDetailItem(w)] : [],
        link: w.url ? { label: 'View live site', url: w.url } : null,
        concept: !!w.concept,
        groups: WEB_CATEGORIES.test(w.category) ? ['web'] : ['fashion'],
      });
    });
  return items;
};

const WorkPage = () => {
  useSeo(page.seo);
  const items = useMemo(buildItems, []);
  const [params, setParams] = useSearchParams();
  const type = page.filters.some((f) => f.key === params.get('type')) ? params.get('type') : 'all';
  const shown = type === 'all' ? items : items.filter((it) => it.groups.includes(type));

  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(null);
  const gallery = active === null ? [] : shown[active]?.gallery || [];

  const pick = (key) => {
    setActive(null);
    setParams(key === 'all' ? {} : { type: key }, { replace: true, preventScrollReset: true });
  };

  return (
    <>
    <section id="work-page" className="relative pt-16 sm:pt-28 pb-16 sm:pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex items-center gap-3">
            <span className="h-px w-8 bg-line" />
            <span className="label">{page.label}</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="font-display text-[clamp(3rem,10vw,7.5rem)] leading-[0.95] tracking-tight text-fg"
          >
            {page.title} <em className="text-accent">{page.accent}</em>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="text-muted text-lg leading-relaxed max-w-2xl">
            {page.intro}
          </motion.p>
        </div>

        {/* Filter */}
        <div role="tablist" aria-label="Filter work" className="flex flex-wrap gap-2">
          {page.filters.map((f) => {
            // The top projects sit above the grid: all three, or Lowtide and Fairish in the fashion view.
            const count = f.key === 'reels' ? reelCount : (f.key === 'all' ? reelCount : 0) + (f.key === 'all' ? items.length : items.filter((it) => it.groups.includes(f.key)).length) + (f.key === 'fashion' ? 2 : 3);
            const on = f.key === type;
            return (
              <button
                key={f.key}
                role="tab"
                aria-selected={on}
                onClick={() => pick(f.key)}
                className={`inline-flex items-center gap-2 h-11 px-5 rounded-full border text-sm font-semibold transition-colors ${
                  on ? 'bg-accent border-accent text-white' : 'border-line text-fg hover:border-accent/60'
                }`}
              >
                {f.label}
                <span className={`font-mono text-[12px] ${on ? 'text-white/80' : 'text-muted'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {/* The three best projects stay on top. Dalia is a speaker site, so the fashion view leaves it out. */}
        {type === 'reels' ? <ReelGrid /> : <FeaturedPair key={type} view={type === 'fashion' ? 'fashion' : 'work'} className="pb-6 sm:pb-12" />}

        {shown.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 sm:gap-y-20">
          {shown.map((c, i) => (
            <div key={`${type}-${c.slug}`} className={i % 2 ? 'md:mt-24' : ''}>
              <CaseCard item={c} index={i} onOpen={() => { setActive(i); setOpen(0); }} />
            </div>
          ))}
        </div>}

        {type === 'all' && <div className="pt-10 sm:pt-16"><ReelGrid heading /></div>}
      </div>

      {active !== null && gallery.length > 0 && (
        <Lightbox items={gallery} index={open} onChange={setOpen} onClose={() => { setOpen(null); setActive(null); }} />
      )}
    </section>
    {/* The archive (moved here from the homepage): websites, identities, social, motion, video. */}
    <div className="border-t border-line">
      <Projects />
    </div>
    </>
  );
};

export default WorkPage;
