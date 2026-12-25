import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowRight, HiPlay, HiSquare2Stack } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import SectionHeading from './ui/SectionHeading';
import Lightbox from './ui/Lightbox';

const { cases } = data;
const pad = (n) => String(n).padStart(2, '0');

// Cover video plays muted only while the card is on screen.
const CoverVideo = ({ src, poster }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '400px 0px' });
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" className="w-full h-full object-cover" />;
};

const slideCount = (c) => c.gallery.reduce((n, g) => n + (g.type === 'carousel' ? g.slides.length : 1), 0);

export const CaseCard = ({ item, index, onOpen }) => {
  const hasVideo = item.gallery.some((g) => g.type === 'video');
  // A case with its own page links there; the rest open the gallery.
  const hasGallery = item.gallery.length > 0;
  // A case with its own page links there, one with a gallery opens the Lightbox,
  // and a plain project links to its live site (or is just a picture).
  let Cover = 'div';
  let coverProps = {};
  if (item.page) {
    Cover = Link;
    coverProps = { to: item.page, 'data-cursor': 'Read', 'aria-label': `Read the ${item.brand} case study` };
  } else if (hasGallery) {
    Cover = 'button';
    coverProps = { onClick: onOpen, 'data-cursor': 'View', 'aria-label': `View ${item.brand}` };
  } else if (item.link) {
    Cover = 'a';
    coverProps = { href: item.link.url, target: '_blank', rel: 'noopener noreferrer', 'data-cursor': 'Visit', 'aria-label': `Visit ${item.brand}` };
  }
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Cover
        {...coverProps}
        className="relative block w-full aspect-[4/3] rounded-[1.75rem] overflow-hidden border border-line bg-card"
      >
        {item.cover.type === 'video' ? (
          <CoverVideo src={item.cover.src} poster={item.cover.poster} />
        ) : (
          <img
            src={item.cover.src}
            alt={item.cover.alt || `${item.brand}: ${item.what.join(', ')}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
          />
        )}
        <span className="absolute top-4 left-4 flex gap-1.5">
          <span className="px-3 py-1 rounded-full bg-black/60 text-white text-xs backdrop-blur">{item.niche}</span>
          {item.concept && (
            <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-semibold">Concept</span>
          )}
        </span>
        {(item.page || hasGallery) && (
          <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 text-white text-[12px] backdrop-blur">
            {item.page ? 'Case study' : <>{hasVideo ? <HiPlay size={12} /> : <HiSquare2Stack size={12} />} {slideCount(item)}</>}
          </span>
        )}
      </Cover>

      <div className="pt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <span className="font-mono text-xs text-accent pt-2">{pad(index + 1)}</span>
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-display text-3xl sm:text-4xl leading-none text-fg">{item.brand}</h3>
            <p className="text-xs text-muted">{item.what.join(' · ')}</p>
          </div>
          <p className="text-muted leading-relaxed max-w-lg">{item.line}</p>
          {item.page && (
            <Link to={item.page} className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent transition-colors">
              Read the case study <HiArrowRight size={14} />
            </Link>
          )}
          {item.link && (
            <a
              href={item.link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-fg hover:text-accent transition-colors"
            >
              {item.link.label} <HiArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
};

// The main section: a few big cases, so a founder can see the output in seconds.
const Cases = () => {
  const [active, setActive] = useState(null); // case index
  const [open, setOpen] = useState(null); // gallery index inside the case
  const gallery = active === null ? [] : cases[active].gallery;

  return (
    <section id="work" className="relative py-16 sm:py-28 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <SectionHeading
          index="01"
          label="Portfolio"
          title="Selected"
          accent="work."
          intro="Identity, merch, stores and launch content for streetwear and lifestyle labels. Projects tagged Concept are self-initiated studio work. Tap any project to see the full set."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 sm:gap-y-20">
          {cases.map((c, i) => (
            <div key={c.slug} className={i % 2 ? 'md:mt-24' : ''}>
              <CaseCard item={c} index={i} onOpen={() => { setActive(i); setOpen(0); }} />
            </div>
          ))}
        </div>
        <div className="flex justify-center">
          <Link
            to="/work"
            className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors"
          >
            See all work
            <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {active !== null && (
        <Lightbox items={gallery} index={open} onChange={setOpen} onClose={() => { setOpen(null); setActive(null); }} />
      )}
    </section>
  );
};

export default Cases;
