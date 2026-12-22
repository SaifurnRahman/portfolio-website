import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { HiSpeakerWave, HiSpeakerXMark, HiPause, HiPlay } from 'react-icons/hi2';
import data from '../data/portfolio.json';

const { showreel: homeReel } = data;

// Full-width studio film under the hero. Plays with sound on at 50% volume.
// Browsers block sound until the visitor interacts with the page, so if that
// happens it starts muted and turns the sound on at the first tap, click,
// scroll or key press (unless the visitor muted it themselves).
const VOLUME = 0.5;
// Phones get a lighter file so the film starts faster on mobile data.
const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

// `reel` defaults to the homepage film; /studio passes its own.
const Showreel = ({ reel = homeReel }) => {
  const showreel = reel;
  const videoSrc = isPhone && showreel.srcMobile ? showreel.srcMobile : showreel.src;
  const ref = useRef(null);
  const userMuted = useRef(false);
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(false);
  const inView = useInView(ref);
  const [muted, setMuted] = useState(false);
  const soundUnlockSet = useRef(false);

  // Start playing: with sound at 50% if the browser allows it, otherwise muted
  // until the visitor's first tap, click or key press.
  const start = () => {
    const video = ref.current;
    if (!video || userPaused.current) return;
    video.volume = VOLUME;
    video.muted = userMuted.current;
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => {});
      if (soundUnlockSet.current) return;
      soundUnlockSet.current = true;
      // Only real taps, clicks and key presses count as permission for sound.
      // A scroll does not: unmuting on scroll makes mobile browsers pause the video.
      const events = ['click', 'touchend', 'keydown'];
      const unlock = (e) => {
        // A tap on the sound button is handled by the button itself.
        if (e?.target?.closest?.('[data-sound-toggle]')) {
          events.forEach((ev) => window.removeEventListener(ev, unlock));
          return;
        }
        const v = ref.current;
        if (userMuted.current || !v) {
          events.forEach((ev) => window.removeEventListener(ev, unlock));
          return;
        }
        const wasPlaying = !v.paused;
        v.volume = VOLUME;
        v.muted = false;
        const keepGoing = wasPlaying ? v.play() : Promise.resolve();
        keepGoing
          .then(() => {
            if (wasPlaying && v.paused) throw new Error('paused');
            events.forEach((ev) => window.removeEventListener(ev, unlock));
            setMuted(false);
          })
          .catch(() => {
            // Not allowed yet (e.g. the touch was a scroll): stay muted, keep playing, try next tap.
            v.muted = true;
            if (wasPlaying) v.play().catch(() => {});
          });
      };
      events.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));
    });
  };

  // Play as soon as the page opens, even if the film is only partly on screen.
  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause while scrolled away, resume when back (unless the visitor paused it).
  const seen = useRef(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (inView) {
      seen.current = true;
      if (video.paused) start();
    } else if (seen.current) {
      video.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const togglePlay = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
      setPaused(false);
    } else {
      userPaused.current = true;
      video.pause();
      setPaused(true);
    }
  };

  const toggleSound = () => {
    const next = !muted;
    userMuted.current = next;
    if (ref.current) {
      ref.current.muted = next;
      ref.current.volume = VOLUME;
    }
    setMuted(next);
  };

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
          src={videoSrc}
          poster={showreel.poster}
          muted={muted}
          loop
          playsInline
          preload="auto"
          autoPlay
          className="w-full aspect-video object-cover"
        />
        <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent">
          <div className="text-white">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/70">Showreel</p>
            <p className="hidden sm:block font-display text-3xl">{showreel.title}</p>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <button
              onClick={togglePlay}
              aria-label={paused ? 'Play video' : 'Pause video'}
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-accent text-white flex items-center justify-center backdrop-blur transition-colors"
            >
              {paused ? <HiPlay size={18} /> : <HiPause size={18} />}
            </button>
            <button
              onClick={toggleSound}
              data-sound-toggle
              aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-accent text-white flex items-center justify-center backdrop-blur transition-colors"
            >
              {muted ? <HiSpeakerXMark size={18} /> : <HiSpeakerWave size={18} />}
            </button>
          </div>
        </figcaption>
      </motion.figure>
    </section>
  );
};

export default Showreel;
