import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HiArrowUpRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import { setPrefill } from '../lib/prefill';
import { track } from '../lib/track';

const { hero, studio } = data;
const ease = [0.22, 1, 0.36, 1];

// Kept here (not imported from the engine) so the controls render with the
// headline, before the WebGL module loads.
const STYLES = [
  { k: 'Arched', f: 'Alfa Slab One' },
  { k: 'Blackletter', f: 'Pirata One' },
  { k: 'Script', f: 'Yellowtail' },
  { k: 'Tall', f: 'Anton' },
];
const COLOURS = [
  { k: 'Bone', c: 'rgb(231,213,185)' },
  { k: 'Black', c: 'rgb(38,36,35)' },
  { k: 'Moss', c: 'rgb(80,88,57)' },
  { k: 'Orange', c: 'rgb(237,98,23)' },
];
const PLACEHOLDER = 'Your brand';

// Preview only: ?font=bricolage shows the headline in Bricolage Grotesque.
const useBricolage = () => {
  const [on] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('font') === 'bricolage');
  useEffect(() => {
    if (!on) return;
    const face = new FontFace('Bricolage Grotesque', 'url(/fonts/bricolage.woff2) format("woff2")', {
      weight: '200 800',
      stretch: '75% 100%',
    });
    document.fonts.add(face);
    face.load().catch(() => {});
  }, [on]);
  return on;
};

const Hero = () => {
  const [name, setName] = useState('');
  const [style, setStyle] = useState(0);
  const [colour, setColour] = useState(1);
  const [ready, setReady] = useState(false);
  const engine = useRef(null);
  const canvasRef = useRef(null);
  const rigRef = useRef(null);
  const stageRef = useRef(null);
  const typedOnce = useRef(false);
  const bricolage = useBricolage();
  const latest = useRef({ name, style, colour });
  latest.current = { name, style, colour };

  // Load the hoodie only after the headline has painted, when the browser is idle.
  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const { createHoodie } = await import('./hero/hoodieEngine');
        if (cancelled || !canvasRef.current) return;
        const l = latest.current;
        const h = await createHoodie({
          canvas: canvasRef.current,
          rig: rigRef.current,
          stage: stageRef.current,
          text: l.name || PLACEHOLDER,
          style: l.style,
          colour: l.colour,
        });
        if (cancelled) return h.destroy();
        engine.current = h;
        // Catch up with anything typed while it loaded.
        const n = latest.current;
        h.set({ text: n.name || PLACEHOLDER, style: n.style, colour: n.colour });
        setReady(true);
      } catch (e) {
        console.warn('Hoodie preview unavailable', e);
      }
    };
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 250));
    const id = idle(start);
    return () => {
      cancelled = true;
      (window.cancelIdleCallback || clearTimeout)(id);
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  // Name changes: reprint after a short pause in typing.
  useEffect(() => {
    const t = setTimeout(() => engine.current?.set({ text: name.trim() || PLACEHOLDER }), 140);
    return () => clearTimeout(t);
  }, [name]);

  const pickStyle = (i) => {
    if (i === style) return;
    setStyle(i);
    engine.current?.set({ style: i });
    track('Hero style changed', { print: STYLES[i].k });
  };
  const pickColour = (i) => {
    if (i === colour) return;
    setColour(i);
    engine.current?.set({ colour: i });
    track('Hero colour changed', { colour: COLOURS[i].k });
  };
  const onType = (e) => {
    setName(e.target.value);
    if (!typedOnce.current && e.target.value.trim()) {
      typedOnce.current = true;
      track('Hero name typed');
    }
  };

  // Opens the project form with the look already written in the message.
  const startWithLook = (e) => {
    e.preventDefault();
    const brand = name.trim();
    const look = `${STYLES[style].k.toLowerCase()} print on a ${COLOURS[colour].k.toLowerCase()} hoodie`;
    const message = [
      brand ? `Brand name: ${brand}` : 'Brand name: (not decided yet)',
      `Look I picked in the hoodie preview: ${look}.`,
      '',
      '',
    ].join('\n');
    track('Hero start with this look', { print: STYLES[style].k, colour: COLOURS[colour].k, named: brand ? 'yes' : 'no' });
    setPrefill({ from: 'hero', projectType: 'Brand identity', message });
    const contact = document.getElementById('contact');
    if (contact) {
      contact.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 700);
    } else window.location.href = '/contact';
  };

  const h1Style = bricolage
    ? { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 680, fontStretch: '86%', letterSpacing: '-0.03em', lineHeight: 0.97 }
    : undefined;

  return (
    <section className="relative pt-10 sm:pt-20 lg:pt-16 pb-12 sm:pb-16 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] gap-x-10 [grid-template-areas:'copy'_'stage'_'make'] lg:[grid-template-areas:'copy_stage'_'make_stage']">
        {/* Headline first: it never waits for the hoodie. */}
        <div className="[grid-area:copy] lg:pt-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="flex flex-wrap items-center gap-3"
          >
            {studio.available && (
              <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-line text-xs text-muted">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                  <span className="relative w-2 h-2 rounded-full bg-emerald-500" />
                </span>
                {studio.availability}
              </span>
            )}
            <span className="label hidden sm:inline">{hero.eyebrow}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease }}
            style={h1Style}
            className="mt-6 sm:mt-8 font-display text-[clamp(3rem,14vw,4.6rem)] lg:text-[clamp(4rem,6.4vw,6.4rem)] leading-[0.98] tracking-tight text-fg"
          >
            <span className="block whitespace-nowrap">{hero.lines[0]}</span>
            <span className="block whitespace-nowrap">
              {hero.lines[1]}{' '}
              <em className="text-accent" style={bricolage ? { fontStyle: 'normal' } : undefined}>
                {hero.accent}
              </em>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease }}
            className="hidden sm:block mt-6 text-muted text-lg leading-relaxed max-w-xl text-balance"
          >
            {hero.short}
          </motion.p>
        </div>

        {/* The hoodie: loads after the headline. Light follows the mouse, or the finger and the scroll on phones. */}
        <div
          ref={stageRef}
          className="[grid-area:stage] relative -mx-4 sm:mx-0 mt-2 lg:mt-0 [perspective:1300px] touch-pan-y select-none lg:self-center"
          aria-hidden={!ready}
        >
          <div className="absolute left-[12%] right-[12%] bottom-[2%] h-[16%] rounded-[50%] bg-black/45 dark:bg-black/80 blur-2xl" />
          <div
            ref={rigRef}
            className="relative mx-auto aspect-[1090/1190] w-[min(82vw,42svh)] sm:w-[min(70vw,52svh)] lg:w-[min(100%,calc((100svh-140px)*0.93))] [transform-style:preserve-3d] will-change-transform"
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`A ${COLOURS[colour].k.toLowerCase()} hoodie printed with ${name.trim() || 'your brand name'}`}
              className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
        </div>

        {/* Controls */}
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.26, ease }}
          onSubmit={startWithLook}
          className="[grid-area:make] lg:mt-8 lg:self-start max-w-xl w-full"
        >
          <label htmlFor="hero-brand" className="block text-fg font-semibold mb-3">
            {hero.prompt}
          </label>
          <input
            id="hero-brand"
            value={name}
            onChange={onType}
            maxLength={14}
            autoComplete="off"
            spellCheck={false}
            placeholder={PLACEHOLDER}
            className="w-full h-14 rounded-2xl border border-line bg-card px-5 text-xl font-semibold text-fg placeholder:text-faint outline-none focus:border-accent focus:ring-4 focus:ring-accent/20 transition"
          />

          <div className="mt-4 flex flex-nowrap items-center justify-between sm:justify-start gap-x-2 sm:gap-x-6">
            <div role="group" aria-label="Print style" className="flex gap-1 sm:gap-1.5">
              {STYLES.map((s, i) => (
                <button
                  key={s.k}
                  type="button"
                  onClick={() => pickStyle(i)}
                  aria-pressed={style === i}
                  aria-label={`${s.k} print`}
                  title={s.k}
                  style={{ fontFamily: `"${s.f}", serif` }}
                  className={`w-10 sm:w-14 h-12 rounded-xl border text-lg sm:text-xl leading-none grid place-items-center transition-colors ${
                    style === i ? 'border-accent text-accent bg-accent/5' : 'border-line text-fg bg-card hover:border-faint'
                  }`}
                >
                  Aa
                </button>
              ))}
            </div>
            <div role="group" aria-label="Hoodie colour" className="flex gap-0.5">
              {COLOURS.map((c, i) => (
                <button
                  key={c.k}
                  type="button"
                  onClick={() => pickColour(i)}
                  aria-pressed={colour === i}
                  aria-label={`${c.k} hoodie`}
                  title={c.k}
                  className="w-9 sm:w-11 h-12 grid place-items-center rounded-xl"
                >
                  <i
                    className={`block w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20 transition-transform ${
                      colour === i ? 'scale-[0.86] outline-2 outline-offset-[3px] outline-accent outline' : ''
                    }`}
                    style={{ background: c.c }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-2 h-14 px-8 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-shadow"
            >
              {hero.lookCta}
              <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
            <p className="text-sm text-muted leading-snug max-w-[21em]">{hero.lookNote}</p>
          </div>
        </motion.form>
      </div>
    </section>
  );
};

export default Hero;
