import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { HiSpeakerWave, HiSpeakerXMark } from 'react-icons/hi2';
import data from '../data/portfolio.json';

const { showreel } = data;

// Full-width studio reel under the hero. Muted loop while on screen; tap to hear it.
const Showreel = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (inView) video.play().catch(() => {});
    else video.pause();
  }, [inView]);

  return (
    <section aria-label="Showreel" className="px-4 sm:px-6 lg:px-8">
      <motion.figure
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-7xl mx-auto rounded-[2rem] overflow-hidden border border-line bg-card"
      >
        <video
          ref={ref}
          src={showreel.src}
          poster={showreel.poster}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          className="w-full aspect-video object-cover"
        />
        <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent">
          <div className="text-white">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/70">Showreel</p>
            <p className="hidden sm:block font-display text-3xl">{showreel.title}</p>
          </div>
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            className="shrink-0 w-11 h-11 rounded-full bg-white/15 hover:bg-accent text-white flex items-center justify-center backdrop-blur transition-colors"
          >
            {muted ? <HiSpeakerXMark size={18} /> : <HiSpeakerWave size={18} />}
          </button>
        </figcaption>
      </motion.figure>
    </section>
  );
};

export default Showreel;
