import React, { useEffect, useRef, useState } from 'react';
import { HiArrowDown } from 'react-icons/hi2';
import { track } from '../../lib/track';

// "One talk becomes a month of content": a wide screen plays a talk; as the
// visitor drags the handle (or scrolls), three vertical slices come out of it,
// turn, and stand up as three phones. Tap a phone to bring it to the front.
// Plain CSS 3D transforms; no scroll locking.

const SCREEN_AR = 1280 / 800;
const PHONE_AR = 360 / 648;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// Progress of one stage between a and b of the overall 0..1.
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));

const TalkScene = ({ scene }) => {
  const stageRef = useRef(null);
  const [W, setW] = useState(960);
  const [p, setP] = useState(0);
  const [front, setFront] = useState(null);
  const dragging = useRef(false);
  const tracked = useRef(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Size from the stage width.
  useEffect(() => {
    const el = stageRef.current;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll drives the progress while the scene crosses the screen (the handle
  // can override it). Passive listener, rAF-throttled, only while near view.
  useEffect(() => {
    if (reduce) {
      setP(1);
      return undefined;
    }
    const el = stageRef.current;
    let raf = 0;
    let near = false;
    const update = () => {
      raf = 0;
      if (dragging.current) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the stage top reaches 85% of the screen, 1 when it reaches 20%.
      setP(clamp((vh * 0.85 - r.top) / (vh * 0.65)));
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) onScroll();
    }, { rootMargin: '200px 0px' });
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  useEffect(() => {
    if (p > 0.95 && !tracked.current) {
      tracked.current = true;
      track('Studio talk scene opened');
    }
    if (p < 0.85 && front !== null) setFront(null);
  }, [p, front]);

  // ---- geometry (px, relative to the stage centre)
  const phone = scene.phones;
  const narrow = W < 640;
  const sw = W * (narrow ? 0.94 : 0.8); // screen
  const sh = sw / SCREEN_AR;
  const sliceH = sh * 0.92;
  const sliceW = sliceH * PHONE_AR;
  const pw = Math.min(W * (narrow ? 0.31 : 0.22), 250); // phone, final
  const ph = pw / PHONE_AR;
  const gap = narrow ? W * 0.025 : W * 0.045;
  const shrink = narrow ? 0.72 : 0.56; // final screen scale
  const capRoom = narrow ? 78 : 84;
  const stageH = Math.max(sh + 24, sh * shrink * 0.45 + ph + capRoom);
  // Final spots: the talk shrinks to the top, the reels stand in front of its lower half.
  const screenY = -stageH / 2 + (sh * shrink) / 2;
  const phonesY = -stageH / 2 + sh * shrink * 0.45 + ph / 2;

  const out = seg(p, 0.0, 0.45); // slices lift out of the screen
  const turn = seg(p, 0.25, 0.8); // they turn and travel to their spot
  const stand = seg(p, 0.55, 1); // they grow into phones
  const swap = seg(p, 0.35, 0.75); // slice of the talk -> the reel
  const caption = seg(p, 0.82, 1);

  const xs = [-(pw + gap), 0, pw + gap];
  const sliceXs = [-sw * 0.3, 0, sw * 0.3];
  const tilt = [16, 0, -16];

  return (
    <div className="space-y-8">
      <div
        ref={stageRef}
        className="relative w-full select-none [perspective:1600px] touch-pan-y"
        style={{ height: stageH }}
        role="group"
        aria-label={scene.ariaLabel}
      >
        {/* The talk on a wide screen */}
        <div
          className="absolute left-1/2 top-1/2 rounded-[1.25rem] overflow-hidden border border-line bg-black shadow-2xl shadow-black/30"
          style={{
            width: sw,
            height: sh,
            transform: `translate(-50%,-50%) translateY(${mix(0, screenY, turn)}px) translateZ(${mix(0, -120, turn)}px) scale(${mix(1, shrink, turn)})`,
            opacity: mix(1, 0.55, stand),
          }}
        >
          <picture>
            <source srcSet="/studio/3d-site.webp" type="image/webp" />
            <img src="/studio/3d-site.jpg" alt="" width="1280" height="800" className="absolute inset-0 w-full h-full object-cover" draggable="false" />
          </picture>
          {/* The holes the slices leave behind */}
          {sliceXs.map((x, i) => (
            <span
              key={i}
              className="absolute top-1/2 left-1/2 bg-black/70 rounded-lg"
              style={{ width: sliceW, height: sliceH, transform: `translate(-50%,-50%) translateX(${x}px)`, opacity: out * 0.9 }}
            />
          ))}
          {/* Player bar: it's a talk, and it's playing */}
          <div className="absolute left-0 right-0 bottom-0 px-4 py-2.5 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent text-white">
            <span className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white" aria-hidden="true" />
            <span className="relative flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
              <span className="absolute inset-y-0 left-0 bg-accent animate-[talkbar_24s_linear_infinite]" />
            </span>
            <span className="font-mono text-xs">{scene.duration}</span>
          </div>
        </div>

        {/* Three slices that become three phones */}
        {phone.map((ph_, i) => {
          const w = mix(sliceW, pw, stand);
          const h = mix(sliceH, ph, stand);
          const x = mix(sliceXs[i], xs[i], turn);
          const y = mix(0, phonesY, turn);
          const z = mix(0, 60, out) + Math.sin(Math.PI * turn) * 140 + (front === i ? 120 : 0);
          const spin = Math.sin(Math.PI * turn) * (i === 1 ? -30 : i === 0 ? -55 : 55);
          const ry = mix(0, tilt[i], stand) + spin;
          const isFront = front === i;
          const canTap = p > 0.85;
          return (
            <button
              key={ph_.src}
              type="button"
              tabIndex={canTap ? 0 : -1}
              aria-hidden={!canTap}
              onClick={() => {
                if (!canTap) return;
                setFront(isFront ? null : i);
                track('Studio phone tapped', { reel: String(i + 1) });
              }}
              aria-pressed={isFront}
              aria-label={`${ph_.caption}. Bring to front`}
              className="absolute left-1/2 top-1/2 p-0 border-0 bg-transparent cursor-pointer focus-visible:outline-none group"
              style={{
                width: w,
                height: h,
                zIndex: isFront ? 30 : i === 1 ? 20 : 10,
                transform: `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) scale(${isFront ? 1.08 : 1})`,
                transition: dragging.current ? 'none' : 'transform 0.35s cubic-bezier(.22,1,.36,1)',
              }}
            >
              <span
                className="absolute inset-0 overflow-hidden bg-black ring-accent group-focus-visible:ring-4"
                style={{
                  borderRadius: mix(8, Math.min(28, pw * 0.13), stand),
                  border: `${mix(0, Math.max(3, pw * 0.028), stand)}px solid #17120e`,
                  boxShadow: `0 0 0 ${2 * out * (1 - stand)}px var(--accent), 0 ${mix(4, 30, stand)}px ${mix(10, 60, stand)}px rgba(0,0,0,${mix(0.2, 0.45, stand)})`,
                }}
              >
                {/* the slice of the talk */}
                <span
                  className="absolute inset-0 bg-no-repeat"
                  style={{
                    backgroundImage: 'url(/studio/3d-site.jpg)',
                    backgroundSize: `${sw}px ${sh}px`,
                    backgroundPosition: `${-(sw / 2 + sliceXs[i] - sliceW / 2)}px ${-(sh - sliceH) / 2}px`,
                    opacity: 1 - swap,
                  }}
                />
                {/* the reel */}
                <picture>
                  <source srcSet={`/studio/${ph_.src}.webp`} type="image/webp" />
                  <img
                    src={`/studio/${ph_.src}.jpg`}
                    alt=""
                    width="360"
                    height="648"
                    loading="lazy"
                    draggable="false"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ opacity: swap }}
                  />
                </picture>
              </span>
              <span
                className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[125%] text-center text-[12px] sm:text-sm text-muted leading-snug pointer-events-none"
                style={{ opacity: caption }}
              >
                <span className="block font-mono text-[12px] text-accent">{ph_.tag}</span>
                {ph_.caption}
              </span>
            </button>
          );
        })}
      </div>

      {/* The handle */}
      {!reduce && (
        <div className="max-w-md mx-auto flex items-center gap-4">
          <span className="font-mono text-[12px] text-faint shrink-0">{scene.from}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(p * 100)}
            aria-label={scene.handle}
            aria-valuetext={p > 0.95 ? scene.to : p < 0.05 ? scene.from : `${Math.round(p * 100)}%`}
            onPointerDown={() => (dragging.current = true)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            onKeyDown={() => (dragging.current = true)}
            onBlur={() => (dragging.current = false)}
            onChange={(e) => setP(Number(e.target.value) / 100)}
            className="talk-handle flex-1 h-11 cursor-grab active:cursor-grabbing"
          />
          <span className="font-mono text-[12px] text-faint shrink-0">{scene.to}</span>
        </div>
      )}

      <div className="flex justify-center">
        <a
          href="#free-mockup"
          className="group inline-flex items-center justify-center gap-2 h-14 px-8 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-shadow"
        >
          {scene.cta}
          <HiArrowDown className="group-hover:translate-y-0.5 transition-transform" />
        </a>
      </div>
    </div>
  );
};

export default TalkScene;
