import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HiChevronLeft, HiChevronRight, HiPause, HiPlay, HiSpeakerWave, HiSpeakerXMark } from 'react-icons/hi2';
import { track } from '../../lib/track';

// Reels turning in a circle. Everything is muted; tap the front reel (or the
// sound button) to hear it, and the circle waits until the sound is off again.
// Add a reel: put <name>.mp4/.webp/.jpg in public/studio/reels and one line in
// portfolio.json -> studioPage.reels.items.
//
// variant: "arc" (curved wall), "ring" (full 3D ring), "stage" (turntable).

const VOLUME = 0.8;
const HOLD = 3200; // ms each reel stays in front (arc, stage)
const RING_SPEED = 0.2; // reels per second (ring)
// The outer reels fade out instead of being cut off.
const EDGE = 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)';
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Where a card sits, from its distance `d` to the front (-n/2 .. n/2).
const place = {
  arc: (d, n, w, W) => {
    const a = Math.abs(d);
    const step = W < 640 ? 1.1 : 1.2;
    const s = 1 - Math.min(a, 3) * 0.05;
    return {
      t: `translate3d(${d * w * step}px,0,${Math.min(a, 2) * w * 0.1}px) rotateY(${clamp(-d * 17, -34, 34)}deg) scale(${s})`,
      o: clamp(2.75 - a, 0, 1),
      dim: clamp(a * 0.16, 0, 0.4),
      z: 50 - Math.round(a * 10),
    };
  },
  ring: (d, n, w) => {
    const th = (d / n) * 360;
    const r = Math.max(1.45, n * 0.235) * w;
    return { t: `rotateY(${th}deg) translateZ(${r}px)`, o: 1, dim: (1 - Math.cos((th * Math.PI) / 180)) * 0.25, z: 0 };
  },
  stage: (d, n, w, W) => {
    const th = (d / n) * Math.PI * 2;
    const depth = (1 + Math.cos(th)) / 2; // 1 front, 0 back
    const rx = Math.min(W * 0.4, w * 1.75);
    const s = 0.5 + 0.5 * depth;
    return {
      t: `translate3d(${Math.sin(th) * rx}px,${(depth - 1) * w * 0.34}px,0) scale(${s})`,
      o: 1,
      dim: (1 - depth) * 0.6,
      z: Math.round(depth * 100),
    };
  },
};

const ReelCarousel = ({ items, variant = 'arc' }) => {
  const n = items.length;
  const stageRef = useRef(null);
  const cards = useRef([]);
  const dims = useRef([]);
  const videos = useRef([]);
  const S = useRef({ pos: 0, target: null, hold: 0, drag: null, moved: false, hover: false });
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [W, setW] = useState(1100);
  const [near, setNear] = useState(false); // close enough to load
  const [view, setView] = useState(false); // on screen
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(!reduce);
  const [sound, setSound] = useState(false);
  const flags = useRef({});
  flags.current = { auto, sound };

  const phone = W < 640;
  const w = phone ? Math.min(W * (variant === 'ring' ? 0.46 : 0.56), 220) : 236;
  const h = (w * 16) / 9;

  useEffect(() => {
    const el = stageRef.current;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    const ioNear = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '500px 0px' });
    const ioView = new IntersectionObserver(([e]) => setView(e.isIntersecting), { threshold: 0.15 });
    ioNear.observe(el);
    ioView.observe(el);
    return () => {
      ro.disconnect();
      ioNear.disconnect();
      ioView.disconnect();
    };
  }, []);

  // Turn the circle. Positions are written straight to the DOM.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const draw = () => {
      const { pos } = S.current;
      for (let i = 0; i < n; i++) {
        const el = cards.current[i];
        if (!el) continue;
        const d = mod(i - pos + n / 2, n) - n / 2;
        const p = place[variant](d, n, w, W);
        el.style.transform = p.t;
        el.style.opacity = p.o;
        el.style.visibility = p.o < 0.02 ? 'hidden' : 'visible';
        el.style.zIndex = p.z;
        if (dims.current[i]) dims.current[i].style.opacity = p.dim;
      }
      setActive(mod(Math.round(pos), n));
    };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = S.current;
      const f = flags.current;
      if (!s.drag) {
        if (s.target !== null) {
          s.pos += (s.target - s.pos) * (1 - Math.exp(-dt * 5));
          if (Math.abs(s.target - s.pos) < 0.002) {
            s.pos = s.target;
            s.target = null;
            s.hold = now + HOLD;
          }
        } else if (f.auto && !f.sound && !s.hover) {
          if (variant === 'ring') {
            if (now > s.hold) s.pos += RING_SPEED * dt;
          } else if (now > s.hold) s.target = Math.round(s.pos) + 1;
        }
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    draw();
    if (view) {
      S.current.hold = Math.max(S.current.hold, performance.now() + (variant === 'ring' ? 0 : HOLD));
      raf = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(raf);
  }, [view, n, w, W, variant]);

  // Only the reels at the front play; the rest wait on a frozen frame.
  const reach = phone ? 0 : 1;
  const dist = (i) => Math.abs(mod(i - active + n / 2, n) - n / 2);
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      const front = i === active;
      if (!front || !sound) v.muted = true;
      const play = view && (sound ? front : !reduce && auto && dist(i) <= reach);
      if (play) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, view, near, sound, auto, reach, reduce]);

  // Scrolled away: the sound goes off and the circle carries on.
  useEffect(() => {
    if (!view) setSound(false);
  }, [view]);

  const mute = useCallback(() => {
    videos.current.forEach((v) => v && (v.muted = true));
    setSound(false);
    S.current.hold = performance.now() + HOLD / 2;
  }, []);

  const goTo = (i) => {
    if (sound) mute();
    const s = S.current;
    const from = Math.round(s.pos);
    const d = mod(i - from + n / 2, n) - n / 2;
    s.target = from + d;
    if (reduce) s.pos = s.target;
  };
  const step = (k) => {
    if (sound) mute();
    const s = S.current;
    s.target = Math.round(s.target ?? s.pos) + k;
    if (reduce) s.pos = s.target;
  };

  // Must run inside the tap itself, or phones refuse to play with sound.
  const toggleSound = () => {
    if (sound) {
      mute();
      return;
    }
    const v = videos.current[active];
    if (!v) return;
    const s = S.current;
    s.target = Math.round(s.pos);
    if (reduce) s.pos = s.target;
    v.currentTime = 0;
    v.volume = VOLUME;
    v.muted = false;
    v.play().catch(() => {});
    setSound(true);
    track('Studio reel sound on', { reel: items[active].title });
  };

  const onCard = (i) => {
    if (S.current.moved) return;
    if (i === active) toggleSound();
    else goTo(i);
  };

  // Drag or swipe sideways to turn it by hand.
  const onDown = (e) => {
    if (e.button) return;
    S.current.moved = false;
    S.current.drag = { x: e.clientX, pos: S.current.pos, id: e.pointerId };
  };
  const onMove = (e) => {
    const s = S.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    const dx = e.clientX - s.drag.x;
    if (!s.moved && Math.abs(dx) > 8) {
      s.moved = true;
      if (sound) mute();
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (s.moved) {
      s.target = null;
      s.pos = s.drag.pos - dx / (w * 1.15);
    }
  };
  const onUp = () => {
    const s = S.current;
    if (!s.drag) return;
    s.drag = null;
    if (s.moved) s.target = Math.round(s.pos);
    // The click that ends a drag must not count as a tap.
    setTimeout(() => (s.moved = false), 0);
  };

  const cur = items[active];
  const ring = variant === 'ring';
  const ringR = Math.max(1.45, n * 0.235) * w;
  const stageH = h + (variant === 'stage' ? w * 0.5 : ring ? w * 0.42 : w * 0.3);
  const btn = 'w-11 h-11 shrink-0 rounded-full border border-line text-fg flex items-center justify-center hover:border-accent hover:text-accent transition-colors';

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Reels edited by SaifurHub">
      <div
        ref={stageRef}
        className="relative -mx-4 sm:mx-0 overflow-x-clip select-none touch-pan-y cursor-grab active:cursor-grabbing"
        style={{ height: stageH, maskImage: variant === 'arc' ? EDGE : undefined, WebkitMaskImage: variant === 'arc' ? EDGE : undefined, perspective: ring ? 1500 : 1300, perspectiveOrigin: ring ? '50% 10%' : '50% 50%' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={(e) => e.pointerType === 'mouse' && (S.current.hover = true)}
        onPointerLeave={() => (S.current.hover = false)}
      >
        {variant === 'stage' && (
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 rounded-[50%] border border-accent/40"
            style={{
              width: Math.min(W * 0.98, w * 4.5),
              height: w * 0.62,
              bottom: 0,
              background: 'radial-gradient(closest-side, color-mix(in srgb, var(--accent) 20%, transparent), transparent)',
            }}
          />
        )}
        <div
          className="absolute left-1/2 top-0"
          style={{ transformStyle: ring ? 'preserve-3d' : 'flat', transform: ring ? `translateY(${w * 0.13}px) translateZ(${-ringR}px)` : `translateY(${variant === 'stage' ? w * 0.2 : w * 0.05}px)`, perspective: ring ? undefined : 1300 }}
        >
          {items.map((it, i) => {
            const on = i === active;
            const load = near && dist(i) <= 1;
            return (
              <div
                key={it.src}
                ref={(el) => (cards.current[i] = el)}
                className="absolute top-0"
                style={{ width: w, height: h, left: -w / 2, transformStyle: ring ? 'preserve-3d' : 'flat', willChange: 'transform' }}
              >
                {/* Shadow on the floor */}
                <span
                  aria-hidden="true"
                  className="absolute pointer-events-none"
                  style={
                    ring
                      ? { left: '-15%', width: '130%', height: w * 0.7, top: h - w * 0.35 + 8, transform: 'rotateX(90deg)', background: 'radial-gradient(closest-side, var(--reel-shadow), transparent)' }
                      : { left: '-8%', width: '116%', height: w * 0.2, bottom: -w * 0.13, background: 'radial-gradient(closest-side, var(--reel-shadow), transparent)' }
                  }
                />
                <button
                  type="button"
                  onClick={() => onCard(i)}
                  tabIndex={on ? 0 : -1}
                  aria-label={on ? `${it.title}. ${sound ? 'Turn sound off' : 'Play with sound'}` : `Show ${it.title}`}
                  className="absolute inset-0 p-0 overflow-hidden bg-black cursor-pointer focus-visible:outline-none focus-visible:ring-4 ring-accent"
                  style={{
                    borderRadius: w * 0.11,
                    border: `${Math.max(3, w * 0.02)}px solid #17120e`,
                    boxShadow: `0 ${w * 0.09}px ${w * 0.2}px -${w * 0.04}px rgba(0,0,0,.45)${on && sound ? ', 0 0 0 3px var(--accent)' : ''}`,
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <video
                    ref={(el) => (videos.current[i] = el)}
                    src={load || videos.current[i]?.src ? `/studio/reels/${it.src}.mp4` : undefined}
                    poster={near ? `/studio/reels/${it.src}.webp` : undefined}
                    muted
                    loop
                    playsInline
                    preload="none"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                  <span ref={(el) => (dims.current[i] = el)} className="absolute inset-0 bg-black pointer-events-none" style={{ opacity: 0 }} />
                  <span
                    className={`absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full text-white flex items-center justify-center transition-opacity duration-300 ${sound ? 'bg-accent' : 'bg-black/65'} ${on ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {on && sound ? <HiSpeakerWave size={18} /> : <HiSpeakerXMark size={18} />}
                  </span>
                </button>
                {ring && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-[#17120e] pointer-events-none"
                    style={{ borderRadius: w * 0.11, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
                  >
                    <img src="/brand/saifurhub-symbol-orange.svg" alt="" className="w-1/3 opacity-80" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4 text-center">
        <p className="min-h-[3rem]">
          <span className="block font-display text-2xl sm:text-3xl text-fg leading-tight">{cur.title}</span>
          <span className="block text-sm text-muted">{cur.type}</span>
        </p>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => step(-1)} aria-label="Previous reel" className={btn}><HiChevronLeft size={18} /></button>
          <button type="button" onClick={() => { if (sound) mute(); setAuto(!auto); }} aria-label={auto ? 'Stop turning' : 'Start turning'} className={btn}>
            {auto ? <HiPause size={18} /> : <HiPlay size={18} />}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            className={`h-11 px-5 rounded-full inline-flex items-center gap-2 text-sm font-bold transition ${sound ? 'bg-accent text-white' : 'border border-line text-fg hover:border-accent'}`}
          >
            {sound ? <HiSpeakerWave size={18} /> : <HiSpeakerXMark size={18} />}
            {sound ? 'Sound on' : 'Hear it'}
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next reel" className={btn}><HiChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
};

export default ReelCarousel;
