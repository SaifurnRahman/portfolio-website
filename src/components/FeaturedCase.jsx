import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowRight, HiArrowUpRight } from 'react-icons/hi2';
import dalia from '../data/daliaCase.json';

// A top project, shown above every other sample. Four tabs swap the big picture;
// the picture itself opens the case study. `project` is a case json (Dalia by default),
// `compact` is the half-width version FeaturedPair puts side by side.
const View = ({ v, dir, playing }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (playing) el.play().catch(() => {});
    else el.pause();
  }, [playing]);
  if (v.image) {
    return (
      <picture>
        <source srcSet={`${dir}/${v.image}.webp`} type="image/webp" />
        <img src={`${dir}/${v.image}.jpg`} alt={v.alt} className="absolute inset-0 w-full h-full object-cover" />
      </picture>
    );
  }
  return (
    <video
      ref={ref}
      src={`${dir}/${v.video}`}
      poster={`${dir}/${v.poster}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      aria-label={v.alt}
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
};

const FeaturedCase = ({ project = dalia, compact = false, className = '' }) => {
  const { featured: f, dir, path, live } = project;
  const [on, setOn] = useState(0);
  const box = useRef(null);
  const inView = useInView(box, { margin: '200px 0px' });
  const reduce = useReducedMotion();
  const v = f.views[on];
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`group ${className}`}
    >
      <Link
        ref={box}
        to={path}
        data-cursor="Read"
        aria-label={`Read the ${f.brand} case study`}
        className="relative block w-full aspect-video rounded-[1.25rem] sm:rounded-[1.75rem] overflow-hidden border border-line bg-card"
      >
        <View key={v.key} v={v} dir={dir} playing={inView && !reduce} />
      </Link>

      <div role="group" aria-label={`Parts of the ${f.brand} project`} className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {f.views.map((x, i) => (
          <button
            key={x.key}
            type="button"
            onClick={() => setOn(i)}
            aria-pressed={on === i}
            className={`min-h-11 px-1 ${compact ? 'sm:px-2' : 'sm:px-4'} rounded-full border text-[13px] sm:text-sm font-semibold transition-colors ${
              on === i ? 'border-accent text-accent' : 'border-line text-muted hover:text-fg hover:border-accent/60'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className={compact ? 'mt-6 space-y-4' : 'mt-7 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-4'}>
        <div className={compact ? 'space-y-3' : 'lg:col-span-6 space-y-3'}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="label">{f.label}</span>
            <span className="px-3 py-1 rounded-full border border-line text-fg text-xs">{f.niche}</span>
            <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-semibold">Concept</span>
          </p>
          <h3 className={`font-display leading-[0.95] text-fg ${compact ? 'text-5xl sm:text-6xl' : 'text-5xl sm:text-7xl'}`}>{f.brand}</h3>
        </div>
        <div className={compact ? 'space-y-4' : 'lg:col-span-6 space-y-4 lg:pt-7'}>
          <p className={`text-muted leading-relaxed ${compact ? '' : 'text-lg'}`}>{f.line}</p>
          <p className="text-sm text-muted">{f.what.join(', ')}</p>
          <div className="flex flex-wrap gap-x-6">
            <Link to={path} className="inline-flex items-center gap-1.5 min-h-11 text-fg font-semibold hover:text-accent transition-colors">
              Read the case study <HiArrowRight size={15} />
            </Link>
            {live && (
              <a href={live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 text-fg font-semibold hover:text-accent transition-colors">
                Open the live site <HiArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default FeaturedCase;
