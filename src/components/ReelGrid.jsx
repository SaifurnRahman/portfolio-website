import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { HiPlay } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import Lightbox from './ui/Lightbox';
import { track } from '../lib/track';

// All reels on /work (?type=reels). They play muted while on screen; a click
// opens the sharper <name>-hd.mp4 full screen, with sound and a timeline.
const { reels } = data.studioPage;
const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
const full = reels.items.map((r) => ({
  type: 'video',
  title: r.title,
  src: `/studio/reels/${r.src}-hd.mp4`,
  poster: `/studio/reels/${r.src}.webp`,
}));

const Reel = ({ reel, onOpen }) => {
  const ref = useRef(null);
  const near = useInView(ref, { margin: '300px 0px', once: true });
  const inView = useInView(ref, { amount: 0.25 });

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (inView && near && !still) v.play().catch(() => {});
    else v.pause();
  }, [inView, near]);

  return (
    <button type="button" onClick={onOpen} aria-label={`Watch ${reel.title} full screen`} className="group block w-full text-left focus-visible:outline-none">
      <span className="relative block aspect-[9/16] overflow-hidden rounded-[1.5rem] sm:rounded-[2.25rem] border border-line bg-black ring-accent group-focus-visible:ring-4">
        <video
          ref={ref}
          src={near ? `/studio/reels/${reel.src}${isPhone ? '-m' : ''}.mp4` : undefined}
          poster={near ? `/studio/reels/${reel.src}.webp` : undefined}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <span className="absolute right-3 bottom-3 w-11 h-11 rounded-full bg-black/65 text-white flex items-center justify-center group-hover:bg-accent transition-colors">
          <HiPlay size={18} />
        </span>
      </span>
      <span className="mt-4 block font-display text-2xl sm:text-3xl text-fg leading-tight group-hover:text-accent transition-colors">{reel.title}</span>
      <span className="block text-sm text-muted">{reel.type}</span>
    </button>
  );
};

const ReelGrid = ({ heading = false }) => {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-10">
      {heading && <h2 className="font-display text-4xl sm:text-6xl leading-none tracking-tight text-fg">Reels & video <em className="text-accent">edits.</em></h2>}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-10 sm:gap-y-14">
        {reels.items.map((r, i) => (
          <Reel key={r.src} reel={r} onOpen={() => { setOpen(i); track('Reel opened full screen', { reel: r.title }); }} />
        ))}
      </div>
      <p className="text-xs text-muted">{reels.note}</p>
      <Lightbox items={full} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </div>
  );
};

export default ReelGrid;
