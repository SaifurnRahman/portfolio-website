import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowDown, HiArrowRight, HiEnvelope } from 'react-icons/hi2';
import { FaWhatsapp } from 'react-icons/fa';
import data from '../data/portfolio.json';
import SectionHeading from '../components/ui/SectionHeading';
import Magnetic from '../components/ui/Magnetic';
import Process from '../components/Process';
import ProofStrip from '../components/ProofStrip';
import TestimonialsSection from '../components/TestimonialsSection';
import StudioForm from '../components/studio/StudioForm';
import Studio from '../components/Studio';
import Lightbox from '../components/ui/Lightbox';
import { workDetailItem } from '../lib/workDetail';
import useSeo from '../lib/useSeo';

const { studioPage: page, studio, contact, proof } = data;
const ease = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');

const WorkVideo = ({ src, poster }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '300px 0px' });
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" className="w-full h-full object-cover" />;
};

const StudioPage = () => {
  useSeo(page.seo);
  const { hero } = page;
  const [detail, setDetail] = useState(null); // work item open in the Lightbox

  return (
    <div id="studio-page">
      {/* 1 — Hero */}
      <section className="relative pt-16 sm:pt-28 pb-14 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex flex-wrap items-center gap-3">
            {studio.available && (
              <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-line text-xs text-muted">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                  <span className="relative w-2 h-2 rounded-full bg-emerald-500" />
                </span>
                {studio.availability}
              </span>
            )}
            <span className="label">{hero.label}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="mt-8 font-display text-[clamp(2.2rem,9.5vw,7.5rem)] leading-[0.95] tracking-tight text-fg"
          >
            <span className="block whitespace-nowrap">{hero.lines[0]}</span>
            <span className="block whitespace-nowrap">
              {hero.lines[1]} <em className="text-accent">{hero.accent}</em>
            </span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease }}
            className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <p className="text-muted text-lg sm:text-xl leading-relaxed max-w-xl">{hero.sub}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href={hero.primary.href} className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25">
                  {hero.primary.label}
                  <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </Magnetic>
              <a href={hero.secondary.href} className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors">
                {hero.secondary.label}
                <HiArrowDown className="group-hover:translate-y-0.5 transition-transform" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2 — Services */}
      <section id="studio-services" className="relative py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <SectionHeading index="01" label="Services" title="Design and code," accent="one studio." intro="Pick one service or combine them. Everything is designed and built in-house, so nothing gets lost between teams." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {page.services.map((s, i) => (
              <motion.article
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: (i % 2) * 0.1 }}
                className="rounded-[1.75rem] border border-line bg-card/70 p-7 sm:p-9 flex flex-col gap-6"
              >
                <span className="font-mono text-xs text-accent">{pad(i + 1)}</span>
                <div className="space-y-2">
                  <h3 className="font-display text-4xl text-fg leading-none">{s.title}</h3>
                  <p className="text-muted">{s.promise}</p>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-fg">
                  {s.items.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" />
                      {d}
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — Work (data-driven: studioPage.work in portfolio.json) */}
      <section id="studio-work" className="relative py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <SectionHeading index="02" label="Portfolio" title="Selected" accent="work." intro="Websites, web apps, identities and motion. Projects tagged Concept are self-initiated studio work." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {page.work.map((w, i) => {
              // A project with details opens them; the live link is inside.
              const Wrap = w.url && !w.details ? 'a' : 'div';
              return (
                <motion.div
                  key={w.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                >
                  <Wrap
                    {...(Wrap === 'a' ? { href: w.url, target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group relative block rounded-[1.5rem] border border-line bg-card/70 overflow-hidden h-full hover:border-accent/50 transition-colors"
                  >
                    {w.details && (
                      <button type="button" onClick={() => setDetail(w)} aria-label={`View ${w.name}`} data-cursor="View" className="absolute inset-0 z-10 rounded-[1.5rem] cursor-pointer" />
                    )}
                    <div className="relative aspect-[4/3] overflow-hidden bg-bg-soft">
                      {w.video ? (
                        <WorkVideo src={w.video} poster={w.image} />
                      ) : (
                        <img src={w.image} alt={w.imageAlt || `${w.name}: ${w.category}`} loading="lazy" decoding="async" className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-700" />
                      )}
                      <span className="absolute top-3 left-3 flex gap-1.5">
                        <span className="px-3 py-1 rounded-full bg-black/60 text-white text-xs backdrop-blur">{w.category}</span>
                        {w.concept && <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-semibold">Concept</span>}
                      </span>
                    </div>
                    <div className="p-5 space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display text-2xl text-fg">{w.name}</h3>
                        {w.url && <HiArrowUpRight className="text-muted group-hover:text-accent transition-colors" />}
                      </div>
                      <p className="text-sm text-muted">{w.line}</p>
                    </div>
                  </Wrap>
                </motion.div>
              );
            })}
          </div>
          <div className="flex justify-center">
            <Link
              to="/work?type=web"
              className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-semibold hover:border-accent/60 transition-colors"
            >
              See all work
              <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
        <Lightbox items={detail ? [workDetailItem(detail)] : []} index={detail ? 0 : null} onChange={() => {}} onClose={() => setDetail(null)} />
      </section>

      {/* 4 — Process (homepage component, generic copy, no comparison table) */}
      <Process steps={page.process} index="03" title="How we" accent="work." intro="A clear process from first call to launch, with you involved at every step." showCompare={false} />

      {/* 5 — How we build */}
      <section aria-label="How we build" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 py-6 border-y border-line">
          <p className="label shrink-0">How we build</p>
          <p className="font-mono text-xs sm:text-sm tracking-[0.18em] uppercase text-muted leading-loose">
            {page.tech.join('  ·  ')}
          </p>
        </div>
      </section>

      {/* 6 — Proof */}
      <ProofStrip stats={proof.stats.slice(0, 2).concat({ value: '2021', label: 'Designing and building since' })} note="Clients across the US, UK, Canada, Australia and Europe" />
      <TestimonialsSection index="05" />

      {/* Who you work with — links to /about */}
      <Studio variant="teaser" bio={data.founder.teaserStudio} />

      {/* 7 — Project form */}
      <StudioForm />

      {/* 8 — Contact strip */}
      <section aria-label="Contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="rounded-[1.75rem] border border-line bg-card/70 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 text-sm">
          <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-3 text-fg hover:text-accent">
            <HiEnvelope className="text-accent" size={18} /> {contact.email}
          </a>
          <a href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-fg hover:text-accent">
            <FaWhatsapp className="text-accent" size={18} /> WhatsApp: {contact.phone}
          </a>
          <p className="text-muted">Based in Dhaka, working worldwide</p>
        </div>
      </section>
    </div>
  );
};

export default StudioPage;
