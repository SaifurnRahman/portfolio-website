import React, { useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link, useParams, Navigate } from 'react-router';
import { HiArrowUpRight, HiArrowLeft } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import studies from '../data/caseStudies.json';
import SectionHeading from '../components/ui/SectionHeading';
import Magnetic from '../components/ui/Magnetic';
import useSeo from '../lib/useSeo';

const { contact } = data;
const ease = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease },
});

// WebP with a JPG fallback. Everything except the hero is lazy-loaded.
const Pic = ({ dir, img, eager = false, className = '', imgClass = '' }) => (
  <picture className={className}>
    <source srcSet={`${dir}/${img.name}.webp`} type="image/webp" />
    <img
      src={`${dir}/${img.name}.jpg`}
      alt={img.alt}
      width={img.w}
      height={img.h}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'auto' : 'async'}
      {...(eager ? { fetchpriority: 'high' } : {})}
      className={`w-full h-full object-cover ${imgClass}`}
    />
  </picture>
);

// Muted loop that only loads and plays while on screen.
const LoopVideo = ({ src, label, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '300px 0px' });
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);
  return (
    <video ref={ref} src={src} muted loop playsInline autoPlay preload="none" aria-label={label} className={`w-full h-full object-cover ${className}`} />
  );
};

const Media = ({ className = '', children }) => (
  <div className={`relative overflow-hidden rounded-[1.5rem] border border-line bg-card ${className}`}>{children}</div>
);

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`relative py-16 sm:py-24 border-t border-line scroll-mt-20 ${className}`}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

const CaseStudyPage = () => {
  const { slug } = useParams();
  const cs = studies[slug];
  useSeo(cs?.seo || data.seo);
  if (!cs) return <Navigate to="/#work" replace />;

  const { dir, hero, snapshot, problem, brief, identity, product, website, film, result, cta } = cs;
  const facts = snapshot.filter((s) => s.v);

  return (
    <article id="case-study">
      {/* 1 — Hero */}
      <header className="relative pt-12 sm:pt-20 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex flex-wrap items-center gap-3">
            <Link to="/#work" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors">
              <HiArrowLeft size={12} /> All work
            </Link>
            <span className="h-px w-6 bg-line" />
            {cs.concept && (
              <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-semibold">Concept</span>
            )}
            <span className="label">{hero.label}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="mt-8 max-w-5xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.98] tracking-tight text-fg"
          >
            {hero.title} <em className="text-accent">{hero.accent}</em>
          </motion.h1>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease }}>
            <Media className="mt-12 aspect-[4/3] sm:aspect-[16/9]">
              <Pic dir={dir} img={hero.image} eager imgClass="object-[center_40%]" />
            </Media>
          </motion.div>
        </div>
      </header>

      {/* 2 — Snapshot */}
      <Section>
        <motion.dl
          {...fadeUp()}
          aria-label="Project snapshot"
          className={`grid grid-cols-2 ${facts.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} rounded-[1.25rem] border border-line overflow-hidden`}
        >
          {facts.map((s, i) => (
            <div
              key={s.k}
              className={`p-5 sm:p-6 bg-card/60 border-line ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t' : ''} lg:border-t-0 ${i ? 'lg:border-l' : 'lg:border-l-0'} ${i === facts.length - 1 && facts.length % 2 ? 'col-span-2 lg:col-span-1' : ''}`}
            >
              <dt className="label mb-2">{s.k}</dt>
              <dd className="text-fg font-medium">{s.v}</dd>
            </div>
          ))}
        </motion.dl>
      </Section>

      {/* 3 — Problem + 4 — Brief */}
      <Section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-start">
          <div className="space-y-6">
            <SectionHeading index="01" label={problem.label} title={problem.title} accent={problem.accent} />
            <motion.div {...fadeUp(0.1)} className="space-y-4 text-muted text-lg leading-relaxed max-w-xl">
              {problem.body.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </motion.div>
          </div>
          <div className="space-y-8">
            <SectionHeading index="02" label={brief.label} title={brief.title} accent={brief.accent} />
            <motion.ul {...fadeUp(0.1)} className="border-t border-line">
              {brief.rows.map((r) => (
                <li key={r.k} className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-5 py-4 border-b border-line">
                  <span className="label !text-accent pt-1">{r.k}</span>
                  <span className="text-fg">{r.v}</span>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </Section>

      {/* 5 — Identity */}
      <Section>
        <div className="space-y-10">
          <SectionHeading index="03" label={identity.label} title={identity.title} accent={identity.accent} intro={identity.intro} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {identity.steps.map((s, i) => (
              <motion.figure key={s.name} {...fadeUp(i * 0.08)} className="m-0">
                <Media className="aspect-[3/2]"><Pic dir={dir} img={s} /></Media>
                <figcaption className="mt-3 text-sm text-muted">
                  <b className="text-fg font-semibold">{s.tag}</b> {s.text}
                </figcaption>
              </motion.figure>
            ))}
          </div>
          <motion.p {...fadeUp()} className="text-muted text-lg leading-relaxed max-w-2xl">{identity.outro}</motion.p>
          <motion.div {...fadeUp()} className="flex flex-wrap gap-x-6 gap-y-3" aria-label="Colour palette">
            {identity.palette.map((c) => (
              <span key={c.hex} className="flex items-center gap-2.5 text-sm text-muted">
                <i className="w-7 h-7 rounded-md border border-line" style={{ background: c.hex }} />
                {c.name} <span className="font-mono text-xs text-faint">{c.hex}</span>
              </span>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* 6 — On product */}
      <Section>
        <div className="space-y-10">
          <SectionHeading index="04" label={product.label} title={product.title} accent={product.accent} intro={product.body} />
          <div className="grid grid-cols-2 md:grid-cols-3 md:grid-rows-2 gap-4 sm:gap-5">
            {product.images.map((img, i) => (
              <motion.div key={img.name} {...fadeUp(i * 0.08)} className={i === 0 ? 'col-span-2 md:row-span-2' : ''}>
                <Media className="aspect-square h-full"><Pic dir={dir} img={img} /></Media>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* 7 — Website */}
      <Section>
        <div className="space-y-10">
          <div className="space-y-5">
            <SectionHeading index="05" label={website.label} title={website.title} accent={website.accent} />
            <motion.p {...fadeUp(0.05)} className="text-muted text-lg leading-relaxed max-w-2xl">{website.body}</motion.p>
            {website.link && (
              <motion.p {...fadeUp(0.1)} className="flex flex-wrap items-center gap-3 text-sm">
                <a href={website.link.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors">
                  {website.link.label}
                  <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
                {website.link.note && <span className="text-muted">({website.link.note})</span>}
              </motion.p>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_300px] gap-5 items-start">
            <motion.div {...fadeUp()}>
              <Media className="max-h-[720px]"><Pic dir={dir} img={website.desktop} imgClass="object-top" /></Media>
            </motion.div>
            <motion.div {...fadeUp(0.1)} className="max-w-[300px] mx-auto md:mx-0 w-full">
              <div className="overflow-hidden rounded-[1.75rem] border-[6px] border-line bg-card max-h-[620px]">
                <Pic dir={dir} img={website.mobile} imgClass="object-top" />
              </div>
            </motion.div>
          </div>
          <motion.div {...fadeUp()}>
            <Media className="" >
              <div style={{ aspectRatio: `${website.scroll.w} / ${website.scroll.h}` }}>
                <LoopVideo src={`${dir}/${website.scroll.src}`} label={website.scroll.label} />
              </div>
            </Media>
          </motion.div>
        </div>
      </Section>

      {/* 8 — Launch content */}
      <Section>
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,340px)_1fr] gap-10 md:gap-16 items-center">
          <motion.div {...fadeUp()} className="max-w-[340px] w-full mx-auto md:mx-0">
            <Media className="aspect-[9/16]">
              <video
                src={`${dir}/${film.src}`}
                poster={`${dir}/${film.poster}.jpg`}
                controls
                playsInline
                preload="none"
                aria-label={film.videoLabel}
                className="w-full h-full object-cover"
              />
            </Media>
          </motion.div>
          <SectionHeading index="06" label={film.label} title={film.title} accent={film.accent} intro={film.body} />
        </div>
      </Section>

      {/* 9 — Result */}
      <Section>
        <div className="space-y-10">
          <SectionHeading index="07" label={result.label} title={result.title} accent={result.accent} />
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {result.items.map((t, i) => (
              <motion.li key={t.slice(0, 20)} {...fadeUp((i % 2) * 0.08)} className="flex gap-4 rounded-[1.25rem] border border-line bg-card/60 p-6 sm:p-7">
                <span className="font-mono text-xs text-accent pt-1">{pad(i + 1)}</span>
                <span className="text-fg leading-relaxed">{t}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 10 — CTA */}
      <Section className="text-center">
        <motion.div {...fadeUp()} className="space-y-6">
          <h2 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight text-fg">
            {cta.title} <em className="text-accent">{cta.accent}</em>
          </h2>
          <p className="text-muted text-lg max-w-xl mx-auto">{cta.body}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Magnetic>
              <Link to="/#contact" className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25">
                Start a project
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </Magnetic>
            <a
              href={contact.instagram.dm}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors"
            >
              DM “{contact.instagram.keyword}” on Instagram
            </a>
          </div>
        </motion.div>
      </Section>
    </article>
  );
};

export default CaseStudyPage;
