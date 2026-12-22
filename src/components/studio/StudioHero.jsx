import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HiArrowDown, HiArrowUpRight } from 'react-icons/hi2';
import { Volume2, VolumeX } from 'lucide-react';
import { WordReveal } from './Reveal';

const ease = [0.22, 1, 0.36, 1];

// Full-bleed hero film. Muted, light file first (smaller one on phones);
// "Sound on" swaps to the version with audio at the same moment.
// Reduced motion: the poster only.
const StudioHero = ({ hero, callHref }) => {
  const ref = useRef(null);
  const [reduce, setReduce] = useState(false);
  const [sound, setSound] = useState(false);
  const v = hero.video;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const on = (e) => setReduce(e.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    el.src = window.matchMedia('(max-width: 767px)').matches ? v.mobile : v.src;
    el.play().catch(() => {});
  }, [reduce, v.mobile, v.src]);

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    const t = el.currentTime;
    const next = !sound;
    if (next && !el.src.endsWith(v.sound)) {
      el.src = v.sound;
      el.currentTime = t;
    }
    el.muted = !next;
    if (next) el.volume = 0.6;
    el.play().catch(() => {});
    setSound(next);
  };

  return (
    <section id="studio-hero" aria-label="SaifurHub Studio" className="relative">
      <div className="relative w-full overflow-hidden bg-[#130F0B] min-h-[640px] h-[88svh] max-h-[900px]">
        {/* the film keeps a 16:9 box and covers the hero, so nothing shifts while it loads */}
        <picture>
          <source srcSet={`${v.poster}.webp`} type="image/webp" />
          <img src={`${v.poster}.jpg`} alt="" width="1280" height="720" fetchpriority="high" className="absolute inset-0 w-full h-full object-cover blur-[6px] scale-105" />
        </picture>
        {!reduce && (
          <video
            ref={ref}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            poster={`${v.poster}.jpg`}
            aria-label={v.alt}
            className={`absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-700 ${sound ? '' : 'blur-[6px] scale-105'}`}
          />
        )}
        <div className={`absolute inset-0 transition-opacity duration-700 ${sound ? 'opacity-0' : 'opacity-100'}`}>
        <div className="absolute inset-0 bg-[rgba(19,15,11,0.45)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(19,15,11,0.85)] via-[rgba(19,15,11,0.45)] to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(19,15,11,0.95)] via-[rgba(19,15,11,0.55)] to-transparent" />
        </div>

        {/* copy fades out while the film plays with sound, so it can be watched */}
        <div className={`absolute inset-x-0 bottom-0 transition-opacity duration-500 ${sound ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} aria-hidden={sound || undefined}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="font-sans text-[11px] font-bold uppercase tracking-[0.28em] text-[#F97316]">
              {hero.label}
            </motion.p>
            <WordReveal
              as="h1"
              immediate
              delay={0.1}
              text={hero.title}
              accent={hero.accent}
              className="mt-5 max-w-5xl font-display text-[clamp(2.4rem,7vw,6.4rem)] leading-[1] tracking-tight text-[#F0EAE4]"
            />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.45, ease }} className="mt-6 space-y-7">
              <p className="max-w-xl text-lg sm:text-xl leading-relaxed text-[#C9C0B8]">{hero.sub}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a href={hero.primary.href} className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#F97316] text-white font-bold shadow-lg shadow-[#F97316]/25 hover:brightness-110 transition">
                  {hero.primary.label}
                  <HiArrowDown className="group-hover:translate-y-0.5 transition-transform" />
                </a>
                <a href={callHref} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-[#F0EAE4]/25 text-[#F0EAE4] font-bold hover:border-[#F97316] transition-colors">
                  {hero.secondary.label}
                  <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
              <p className="text-xs sm:text-sm text-[#A39A92]">{hero.trust}</p>
            </motion.div>
          </div>
        </div>

        {!reduce && v.sound && (
          <button
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? 'Mute and show the page' : 'Watch the film with sound'}
            className="absolute right-4 top-4 sm:right-6 sm:top-6 lg:top-auto lg:right-8 lg:bottom-8 w-12 h-12 rounded-full border border-[#F0EAE4]/25 bg-[#130F0B]/60 backdrop-blur text-[#F0EAE4] flex items-center justify-center hover:border-[#F97316] transition-colors"
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        )}
      </div>
    </section>
  );
};

export default StudioHero;
