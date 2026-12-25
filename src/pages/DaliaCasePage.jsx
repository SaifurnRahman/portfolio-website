import React, { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowLeft } from 'react-icons/hi2';
import cs from '../data/daliaCase.json';
import SectionHeading from '../components/ui/SectionHeading';
import Magnetic from '../components/ui/Magnetic';
import useSeo from '../lib/useSeo';

const { dir } = cs;
const ease = [0.22, 1, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease },
});

const Pic = ({ img, className = '' }) => (
  <picture>
    <source srcSet={`${dir}/${img.name}.webp`} type="image/webp" />
    <img src={`${dir}/${img.name}.jpg`} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className={`block w-full h-auto ${className}`} />
  </picture>
);

const Media = ({ className = '', children }) => (
  <div className={`relative overflow-hidden rounded-[1.5rem] border border-line bg-card ${className}`}>{children}</div>
);

// Silent loop: loads near the screen, plays only on screen, never with reduced motion.
const Loop = ({ src, poster, label }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '200px 0px' });
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView && !reduce) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduce]);
  return (
    <video
      ref={ref}
      src={`${dir}/${src}`}
      poster={`${dir}/${poster}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      controls={!!reduce}
      aria-label={label}
      className="block w-full aspect-video object-cover"
    />
  );
};

// A film with sound: the visitor presses play.
const Film = ({ film, className = '' }) => (
  <video src={`${dir}/${film.src}`} poster={`${dir}/${film.poster}.jpg`} controls playsInline preload="none" aria-label={film.label} className={`block w-full object-cover ${className}`} />
);

const Section = ({ id, children }) => (
  <section id={id} className="relative py-16 sm:py-24 border-t border-line scroll-mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">{children}</div>
  </section>
);

const DaliaCasePage = () => {
  useSeo(cs.seo);
  const { hero, snapshot, problem, booking, world, logo, film, brand, result, cta } = cs;
  return (
    <article id="case-study">
      <header className="relative pt-12 sm:pt-20 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/work" className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-0 text-xs text-muted hover:text-accent transition-colors">
              <HiArrowLeft size={12} /> All work
            </Link>
            <span className="h-px w-6 bg-line" />
            <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-semibold">Concept</span>
            <span className="label">{hero.label}</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="mt-8 max-w-5xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.98] text-fg"
          >
            {hero.title} <em className="text-accent">{hero.accent}</em>
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <p className="text-muted text-lg leading-relaxed max-w-xl">{hero.intro}</p>
            {cs.live && (
              <a href={cs.live} target="_blank" rel="noopener noreferrer" className="group shrink-0 self-start sm:self-auto inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-white font-semibold">
                {hero.liveLabel}
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }}>
            <Media className="mt-12"><Loop src={hero.video} poster={hero.poster} label={hero.videoLabel} /></Media>
          </motion.div>
          <dl aria-label="Project snapshot" className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
            {snapshot.map((s) => (
              <div key={s.k}>
                <dt className="text-sm text-muted">{s.k}</dt>
                <dd className="mt-1 text-fg font-medium">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <Section id="problem">
        <SectionHeading label={problem.label} title={problem.title} accent={problem.accent} />
        <motion.p {...fadeUp()} className="text-muted text-lg leading-relaxed max-w-xl">{problem.body}</motion.p>
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {problem.stats.map((s, i) => (
            <motion.div key={s.t} {...fadeUp(i * 0.06)}>
              <dt className="font-display text-7xl sm:text-8xl leading-none text-fg">
                {s.n}
                <span className="ml-2 font-sans text-lg font-medium tracking-normal text-muted">{s.of}</span>
              </dt>
              <dd className="mt-3 text-muted leading-relaxed max-w-[16rem]">{s.t}</dd>
            </motion.div>
          ))}
        </dl>
        <p className="text-sm text-muted">{problem.note}</p>
      </Section>

      <Section id="booking">
        <SectionHeading label={booking.label} title={booking.title} accent={booking.accent} intro={booking.intro} />
        <motion.div {...fadeUp()}><Media><Loop src={booking.video} poster={booking.poster} label={booking.videoLabel} /></Media></motion.div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {booking.steps.map((s, i) => (
            <motion.li key={s.t} {...fadeUp((i % 3) * 0.06)} className="flex gap-4">
              <span className="font-display text-3xl leading-none text-accent w-7 shrink-0">{i + 1}</span>
              <span>
                <b className="block text-fg text-lg font-semibold">{s.t}</b>
                <span className="block mt-1 text-muted leading-relaxed">{s.d}</span>
              </span>
            </motion.li>
          ))}
        </ol>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {booking.shots.map((s, i) => (
            <motion.figure key={s.name} {...fadeUp(i * 0.08)}>
              <Media><Pic img={s} /></Media>
              <figcaption className="mt-3 text-sm text-muted">{s.tag}</figcaption>
            </motion.figure>
          ))}
        </div>
        <p className="text-sm text-muted">{booking.note}</p>
      </Section>

      <Section id="website">
        <SectionHeading label={world.label} title={world.title} accent={world.accent} intro={world.intro} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {world.shots.map((s, i) => <motion.div key={s.name} {...fadeUp(i * 0.08)}><Media><Pic img={s} /></Media></motion.div>)}
        </div>
        <div className="flex gap-4 sm:gap-8 sm:justify-center overflow-x-auto sm:overflow-visible snap-x -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 [scrollbar-width:none]">
          {world.phones.map((s, i) => (
            <motion.div key={s.name} {...fadeUp(i * 0.08)} className="snap-center shrink-0 w-[62%] sm:w-[260px]">
              <div className="overflow-hidden rounded-[2rem] border-[6px] border-line bg-card"><Pic img={s} /></div>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section id="logo">
        <SectionHeading label={logo.label} title={logo.title} accent={logo.accent} intro={logo.intro} />
        <motion.div {...fadeUp()}><Media><Pic img={logo.main} /></Media></motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {logo.versions.map((s, i) => <motion.div key={s.name} {...fadeUp(i * 0.08)}><Media><Pic img={s} /></Media></motion.div>)}
        </div>
      </Section>

      <Section id="film">
        <SectionHeading label={film.label} title={film.title} accent={film.accent} intro={film.intro} />
        <div className="grid grid-cols-1 md:grid-cols-[3.16fr_1fr] gap-5 items-start">
          <motion.div {...fadeUp()}><Media><Film film={film.wide} className="aspect-video" /></Media></motion.div>
          <motion.div {...fadeUp(0.1)} className="w-[62%] sm:w-[240px] md:w-full mx-auto"><Media><Film film={film.tall} className="aspect-[9/16]" /></Media></motion.div>
        </div>
      </Section>

      <Section id="brand">
        <SectionHeading label={brand.label} title={brand.title} accent={brand.accent} />
        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          {brand.scenes.map((s, i) => (
            <motion.div key={s.name} {...fadeUp((i % 2) * 0.08)} className={i < 2 ? 'col-span-2 md:col-span-1' : ''}><Media><Pic img={s} /></Media></motion.div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {brand.posts.map((s, i) => <motion.div key={s.name} {...fadeUp(i * 0.08)}><Media className="!rounded-xl sm:!rounded-[1.5rem]"><Pic img={s} /></Media></motion.div>)}
        </div>
        <div className="space-y-5">
          <h3 className="font-display text-3xl sm:text-4xl text-fg">{brand.guideTitle}</h3>
          <div tabIndex={0} role="region" aria-label="Brand guideline pages" className="-mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-6 lg:scroll-px-8 pb-4">
            {brand.guide.map((g) => (
              <div key={g.name} className="snap-start shrink-0 w-[82%] sm:w-[46%]"><Media><Pic img={{ ...g, w: 1280, h: 720 }} /></Media></div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3" aria-label="Colour palette">
          {brand.palette.map((c) => (
            <span key={c.hex} className="flex items-center gap-2.5 text-sm text-muted">
              <i className="w-8 h-8 rounded-full border border-line" style={{ background: c.hex }} />
              {c.name} <span className="font-mono text-xs">{c.hex}</span>
            </span>
          ))}
        </div>
      </Section>

      <Section id="result">
        <SectionHeading label={result.label} title={result.title} accent={result.accent} />
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-line">
          {result.items.map((t) => (
            <motion.li key={t} {...fadeUp()} className="py-6 border-b border-line text-fg text-lg leading-relaxed">{t}</motion.li>
          ))}
        </ul>
      </Section>

      <section className="relative py-20 sm:py-28 border-t border-line text-center">
        <motion.div {...fadeUp()} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-display text-5xl sm:text-7xl leading-[0.95] text-fg">{cta.title} <em className="text-accent">{cta.accent}</em></h2>
          <p className="text-muted text-lg max-w-xl mx-auto">{cta.body}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Magnetic>
              <Link to={cta.href} className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25">
                {cta.button}
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </Magnetic>
          </div>
          <p className="pt-8 text-sm text-muted max-w-xl mx-auto">{cs.disclaimer}</p>
        </motion.div>
      </section>
    </article>
  );
};

export default DaliaCasePage;
