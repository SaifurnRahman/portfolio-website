import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HiChevronLeft, HiChevronRight, HiPause, HiPlay, HiSpeakerWave, HiSpeakerXMark } from 'react-icons/hi2';
import { track } from '../../lib/track';

// Reels turning in a circle. Everything is muted; tap the front reel (or the
// sound button) to hear it, and the circle waits until the sound is off again.
// Add a reel: put <name>.mp4/.webp/.jpg in public/studio/reels and one line in
// portfolio.json -> studioPage.reels.items.
// Phones load the lighter <name>-m.mp4.

const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
const VOLUME = 0.8;
const HOLD = 2100; // ms each reel stays in front
// The outer reels fade out instead of being cut off.
const edge = (p) => `linear-gradient(90deg, transparent, #000 ${p}%, #000 ${100 - p}%, transparent)`;
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// Where a card sits on the curved row, from its distance `d` to the front.
const place = (d, n, w, phone) => {
  const a = Math.abs(d);
  const near = Math.min(a, 1);
  const s = phone ? 1 - near * 0.14 : 1 - Math.min(a, 3) * 0.05;
  const step = phone ? 1.02 : 1.2;
  return {
    t: `translate3d(${d * w * step}px,${Math.min(a, 3) ** 2 * w * (phone ? 0.07 : 0.055)}px,${phone ? 0 : Math.min(a, 2) * w * 0.1}px) rotateZ(${clamp(d * 3, -9, 9)}deg) rotateY(${clamp(-d * 19, -36, 36)}deg) scale(${s})`,
    o: clamp((Math.min(2.75, n / 2) - a) * 2, 0, 1), // gone before it wraps round to the other side
    dim: clamp(a * 0.16, 0, 0.4),
    z: 50 - Math.round(a * 10),
  };
};

const ReelCarousel = ({ items }) => {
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
  const [time, setTime] = useState({ t: 0, d: 0 });
  const flags = useRef({});
  flags.current = { auto, sound };

  const phone = W < 640;
  const w = phone ? Math.min(W * 0.33, 200) : 236; // phones: three reels side by side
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
        const p = place(d, n, w, phone);
        el.style.transform = p.t;
        el.style.opacity = p.o;
        el.style.visibility = p.o < 0.02 ? 'hidden' : 'visible';
        el.style.zIndex = p.z;
        if (dims.current[i]) dims.current[i].style.opacity = p.dim;
      }
      setActive(mod(Math.round(pos), n));
    };
    const tick = (now) => {
      const dt = Math.min(0.2, (now - last) / 1000);
      last = now;
      const s = S.current;
      const f = flags.current;
      if (!s.drag) {
        if (s.target !== null) {
          s.pos += (s.target - s.pos) * (1 - Math.exp(-dt * 6));
          if (Math.abs(s.target - s.pos) < 0.002) {
            s.pos = s.target;
            s.target = null;
            s.hold = now + HOLD;
          }
        } else if (f.auto && !f.sound && !s.hover) {
          if (now > s.hold) s.target = Math.round(s.pos) + 1;
        }
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    draw();
    if (view) {
      S.current.hold = Math.max(S.current.hold, performance.now() + HOLD);
      raf = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(raf);
  }, [view, n, w, phone]);

  // Every reel on screen keeps playing, also while one of them has its sound on.
  // Phones show three at a time, so the hidden ones rest.
  const reach = phone ? 1 : n;
  const dist = (i) => Math.abs(mod(i - active + n / 2, n) - n / 2);
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      const front = i === active;
      if (!front || !sound) v.muted = true;
      const play = view && ((sound && front) || (!reduce && dist(i) <= reach));
      if (play) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, view, near, sound, reach, reduce]);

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
    setTime({ t: 0, d: v.duration || 0 });
    setSound(true);
    track('Studio reel sound on', { reel: items[active].title });
  };

  const seek = (t) => {
    const v = videos.current[active];
    if (v) v.currentTime = t;
    setTime((x) => ({ ...x, t }));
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
  const stageH = h + w * 0.42;
  const mask = edge(phone ? 2 : 12);
  const radius = w * 0.17;
  const btn = 'w-11 h-11 shrink-0 rounded-full border border-line text-fg flex items-center justify-center hover:border-accent hover:text-accent transition-colors';

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Reels edited by SaifurHub">
      <div
        ref={stageRef}
        className="relative -mx-4 sm:mx-0 overflow-x-clip select-none touch-pan-y cursor-grab active:cursor-grabbing"
        style={{ height: stageH, maskImage: mask, WebkitMaskImage: mask }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={(e) => e.pointerType === 'mouse' && (S.current.hover = true)}
        onPointerLeave={() => (S.current.hover = false)}
      >
        <div
          className="absolute left-1/2 top-0"
          style={{ transform: `translateY(${w * 0.05}px)`, perspective: 1300 }}
        >
          {items.map((it, i) => {
            const on = i === active;
            const load = near && dist(i) <= reach;
            return (
              <div
                key={it.src}
                ref={(el) => (cards.current[i] = el)}
                className="absolute top-0"
                style={{ width: w, height: h, left: -w / 2, willChange: 'transform' }}
              >
                {/* Shadow on the floor */}
                <span
                  aria-hidden="true"
                  className="absolute pointer-events-none"
                  style={{ left: '-8%', width: '116%', height: w * 0.2, bottom: -w * 0.13, background: 'radial-gradient(closest-side, var(--reel-shadow), transparent)' }}
                />
                <button
                  type="button"
                  onClick={() => onCard(i)}
                  tabIndex={on ? 0 : -1}
                  aria-label={on ? `${it.title}. ${sound ? 'Turn sound off' : 'Play with sound'}` : `Show ${it.title}`}
                  className="absolute inset-0 p-0 overflow-hidden bg-black cursor-pointer focus-visible:outline-none focus-visible:ring-4 ring-accent"
                  style={{
                    borderRadius: radius,
                    border: `${Math.max(3, w * 0.02)}px solid #17120e`,
                    boxShadow: `0 ${w * 0.09}px ${w * 0.2}px -${w * 0.04}px rgba(0,0,0,.45)${on && sound ? ', 0 0 0 3px var(--accent)' : ''}`,
                  }}
                >
                  <video
                    ref={(el) => (videos.current[i] = el)}
                    src={load || videos.current[i]?.src ? `/studio/reels/${it.src}${isPhone ? '-m' : ''}.mp4` : undefined}
                    poster={near ? `/studio/reels/${it.src}.webp` : undefined}
                    muted
                    loop
                    playsInline
                    preload="none"
                    onTimeUpdate={(e) => flags.current.sound && i === active && setTime({ t: e.currentTarget.currentTime, d: e.currentTarget.duration || 0 })}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                  <span ref={(el) => (dims.current[i] = el)} className="absolute inset-0 bg-black pointer-events-none" style={{ opacity: 0 }} />
                  <span
                    className={`absolute right-2.5 bottom-2.5 rounded-full text-white flex items-center justify-center transition-opacity duration-300 ${sound ? 'bg-accent' : 'bg-black/65'} ${on ? 'opacity-100' : 'opacity-0'}`}
                    style={{ width: phone ? 30 : 40, height: phone ? 30 : 40 }}
                  >
                    {on && sound ? <HiSpeakerWave size={phone ? 14 : 18} /> : <HiSpeakerXMark size={phone ? 14 : 18} />}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4 text-center">
        <div className="w-full max-w-xs">
          <p className="font-display text-2xl sm:text-3xl text-fg leading-tight">{cur.title}</p>
          {/* Same height either way, so nothing jumps when the sound comes on */}
          <div className="h-11 flex items-center justify-center gap-3">
            {sound ? (
              <>
                <span className="font-mono text-xs text-muted w-9 text-right">{clock(time.t)}</span>
                <input
                  type="range"
                  min="0"
                  max={time.d || 1}
                  step="0.1"
                  value={Math.min(time.t, time.d || 1)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label={`Timeline, ${cur.title}`}
                  aria-valuetext={`${clock(time.t)} of ${clock(time.d)}`}
                  className="reel-time flex-1 min-w-0 h-11 cursor-pointer"
                  style={{ '--p': `${time.d ? (time.t / time.d) * 100 : 0}%` }}
                />
                <span className="font-mono text-xs text-muted w-9 text-left">{clock(time.d)}</span>
              </>
            ) : (
              <span className="text-sm text-muted">{cur.type}</span>
            )}
          </div>
        </div>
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
