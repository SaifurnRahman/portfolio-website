import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useTilt, useTouch } from '../lib/motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowRight, HiPlay, HiSquare2Stack } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import SectionHeading from './ui/SectionHeading';
import Lightbox from './ui/Lightbox';
import FeaturedPair from './FeaturedPair';

// Lowtide is shown in the top projects, so its older brand card is left out of the grid
// (the brand page /work/lowtide is still there, linked from /work/lowtide-store).
const cases = data.cases.filter((c) => c.slug !== 'lowtide');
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

// Pictures a card flips through on hover (or swipe): the case's own `peek`
// list, else the first slides of its first carousel. Video covers keep the video.
const peekOf = (c) => {
  if (c.peek) return c.peek;
  if (c.cover.type === 'video') return [];
  const car = c.gallery.find((g) => g.type === 'carousel');
  if (!car) return [];
  return car.slides.slice(0, 4).map((x) => ({ src: typeof x === 'string' ? x : x.src }));
};

const slideCount = (c) => c.gallery.reduce((n, g) => n + (g.type === 'carousel' ? g.slides.length : 1), 0);

export const CaseCard = ({ item, index, onOpen }) => {
  const peek = peekOf(item);
  const [shown, setShown] = useState(0);
  const swipe = useRef(null);
  const swiped = useRef(false);
  const flips = peek.length > 1;
  const cardRef = useRef(null);
  const manual = useRef(false);
  const touch = useTouch();
  const reduce = useReducedMotion();
  const tilt = useTilt(5);
  // Phones: the pictures change by themselves as the card scrolls up the screen
  // (until the visitor swipes, then the swipe is in charge).
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!flips || !touch || reduce || manual.current) return;
    const i = Math.min(peek.length - 1, Math.max(0, Math.floor(((p - 0.22) / 0.5) * peek.length)));
    setShown((cur) => (cur === i ? cur : i));
  });
  // Mouse: the position across the card picks the picture. Touch: a sideways swipe.
  const peekHandlers = flips
    ? {
        onPointerMove: (e) => {
          tilt.handlers.onPointerMove?.(e);
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          setShown(Math.min(peek.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * peek.length))));
        },
        onPointerLeave: (e) => {
          tilt.handlers.onPointerLeave?.(e);
          if (e.pointerType === 'mouse') setShown(0);
        },
        onTouchStart: (e) => {
          const t = e.touches[0];
          swipe.current = { x: t.clientX, y: t.clientY };
          swiped.current = false;
        },
        onTouchEnd: (e) => {
          const s0 = swipe.current;
          if (!s0) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - s0.x;
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(t.clientY - s0.y) * 1.3) {
            swiped.current = true;
            manual.current = true;
            setShown((i) => (i + (dx < 0 ? 1 : -1) + peek.length) % peek.length);
          }
          swipe.current = null;
        },
        // A swipe flips the picture; it must not also open the case.
        onClickCapture: (e) => {
          if (swiped.current) {
            e.preventDefault();
            e.stopPropagation();
            swiped.current = false;
          }
        },
      }
    : tilt.handlers;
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
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Cover
        {...coverProps}
        {...peekHandlers}
        style={tilt.style}
        className={`spot spot-top relative block w-full aspect-[4/3] rounded-[1.75rem] overflow-hidden border border-line bg-card ${flips ? 'touch-pan-y' : ''}`}
      >
        {flips ? (
          <>
            {peek.map((pic, i) => (
              <img
                key={pic.src}
                src={pic.src}
                alt={i === 0 ? item.cover.alt || `${item.brand}: ${item.what.join(', ')}` : ''}
                aria-hidden={i === 0 ? undefined : 'true'}
                loading="lazy"
                decoding="async"
                draggable="false"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${shown === i ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            {/* Which picture is showing */}
            <span className="absolute bottom-3 left-4 right-4 flex gap-1.5 pointer-events-none" aria-hidden="true">
              {peek.map((pic, i) => (
                <span key={pic.src} className={`h-1 flex-1 rounded-full transition-colors ${shown === i ? 'bg-white' : 'bg-white/35'}`} />
              ))}
            </span>
            {peek[shown].label && (
              <span className="absolute bottom-6 left-4 px-2.5 py-1 rounded-full bg-black/60 text-white text-[12px] backdrop-blur pointer-events-none" aria-hidden="true">
                {peek[shown].label}
              </span>
            )}
          </>
        ) : item.cover.type === 'video' ? (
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
            <Link to={item.page} className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-0 text-sm text-fg hover:text-accent transition-colors">
              Read the case study <HiArrowRight size={14} />
            </Link>
          )}
          {item.link && (
            <a
              href={item.link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-0 text-sm text-fg hover:text-accent transition-colors"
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
        <FeaturedPair view="home" className="pb-6 sm:pb-12" />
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
