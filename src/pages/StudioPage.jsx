import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowRight, HiCheck, HiPlus, HiArrowsPointingOut } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import StudioHero from '../components/studio/StudioHero';
import Terminal from '../components/studio/Terminal';
import MockupForm from '../components/studio/MockupForm';
import TalkScene from '../components/studio/TalkScene';
import ReelCarousel from '../components/studio/ReelCarousel';
import FeaturedCase from '../components/FeaturedCase';
import { WordReveal, Kicker, Stagger, item } from '../components/studio/Reveal';
import useSeo from '../lib/useSeo';
import { setPrefill } from '../lib/prefill';
import Focus from '../components/ui/Focus';
import { useSpotlight } from '../lib/motion';

const { studioPage: page, contact } = data;

// Until a Calendly link is set, "Book a call" opens WhatsApp with a message ready.
export const callHref =
  page.calendly ||
  `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent("Hi Saif, I'd like to book a 15-minute call about my website or content.")}`;

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`relative py-20 sm:py-28 scroll-mt-20 ${className}`}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

const H2 = ({ title, accent, className = '' }) => (
  <WordReveal text={title} accent={accent} className={`font-display text-5xl sm:text-7xl leading-[0.98] tracking-tight text-fg ${className}`} />
);

const Pic = ({ img, className = '' }) => (
  <picture>
    <source srcSet={`/studio/${img.name}.webp`} type="image/webp" />
    <img src={`/studio/${img.name}.jpg`} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className={className} />
  </picture>
);

// A line that gets an orange strike-through drawn left to right. The strike is a
// background on the inline text, so it follows every wrapped line.
const Struck = ({ text, i }) => {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial={reduce ? false : 'hide'}
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      variants={{ hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, delay: i * 0.08 } } }}
      className="font-display text-3xl sm:text-5xl leading-tight text-muted"
    >
      <motion.span
        variants={{
          hide: { backgroundSize: '0% 3px' },
          show: { backgroundSize: '100% 3px', transition: { duration: 0.6, delay: 0.35 + i * 0.12, ease: [0.65, 0, 0.35, 1] } },
        }}
        style={{
          backgroundImage: 'linear-gradient(var(--color-accent), var(--color-accent))',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '0 58%',
          backgroundSize: reduce ? '100% 3px' : undefined,
          WebkitBoxDecorationBreak: 'clone',
          boxDecorationBreak: 'clone',
        }}
      >
        <span className="sr-only">Crossed out: </span>“{text}”
      </motion.span>
    </motion.li>
  );
};

const Faq = ({ items }) => {
  const [open, setOpen] = useState(0);
  return (
    <ul className="border-t border-line">
      {items.map((f, i) => {
        const on = open === i;
        return (
          <li key={f.q} className="border-b border-line">
            <h3>
              <button
                onClick={() => setOpen(on ? null : i)}
                aria-expanded={on}
                aria-controls={`faq-${i}`}
                id={`faq-q-${i}`}
                className="w-full flex items-center justify-between gap-6 py-6 text-left text-lg sm:text-xl text-fg hover:text-accent transition-colors"
              >
                {f.q}
                <HiPlus className={`shrink-0 text-accent transition-transform duration-300 ${on ? 'rotate-45' : ''}`} />
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={`grid transition-[grid-template-rows] duration-300 ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden">
                <p className="pb-6 max-w-2xl text-muted leading-relaxed">{f.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

const StudioPage = () => {
  useSeo(page.seo);
  const { hero, reels, who, problems, offer, packages, howItWorks, mockup, faq, contactStrip } = page;
  const spot = useSpotlight();

  return (
    <div id="studio-page">
      <StudioHero hero={hero} callHref={callHref} />

      {/* The best project, straight after the film */}
      <Section id="studio-featured">
        <FeaturedCase />
      </Section>

      {/* Reels turning in a circle */}
      <Section id="studio-reels" className="border-t border-line">
        <div className="space-y-10 sm:space-y-12">
          <div className="max-w-3xl space-y-5">
            <Kicker>{reels.label}</Kicker>
            <H2 title={reels.title} accent={reels.accent} />
            <p className="text-muted text-lg leading-relaxed max-w-xl">{reels.sub}</p>
          </div>
          <ReelCarousel items={reels.items} />
          <div className="flex flex-col items-center gap-6">
            <Link to="/work?type=reels" className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-bold hover:border-accent/60 transition-colors">
              <HiArrowsPointingOut className="text-accent" size={18} />
              Watch all reels full screen
              <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <p className="text-center text-xs text-muted">{reels.note}</p>
          </div>
        </div>
      </Section>

      {/* Who we work with */}
      <Section id="studio-who">
        <div className="space-y-12">
          <div className="space-y-5">
            <Kicker>{who.label}</Kicker>
            <H2 title={who.title} accent={who.accent} />
          </div>
          <Stagger className="-mx-4 px-4 sm:mx-0 sm:px-0 flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 pb-2 [scrollbar-width:none]">
            {who.items.map((w, i) => (
              <motion.article
                key={w.title}
                variants={item}
                className="snap-start shrink-0 w-[72%] sm:w-[42%] lg:w-auto rounded-[1.25rem] border border-line bg-card/50 p-6 flex flex-col justify-between gap-10 min-h-[220px] transition-all duration-300 hover:-translate-y-1 hover:border-accent/70"
              >
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <div className="space-y-2">
                  <h3 className="font-display text-3xl text-fg leading-tight">{w.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{w.line}</p>
                </div>
              </motion.article>
            ))}
          </Stagger>
        </div>
      </Section>

      {/* Problems */}
      <Section id="studio-problems" className="border-t border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-5">
            <Kicker>{problems.label}</Kicker>
            <H2 title={problems.title} />
          </div>
          <div className="lg:col-span-8 space-y-12">
            <ul className="space-y-5">
              {problems.items.map((t, i) => <Struck key={t} text={t} i={i} />)}
            </ul>
            <WordReveal as="p" text={problems.answer} accent={problems.answerAccent} className="font-display text-5xl sm:text-7xl leading-none text-fg" />
          </div>
        </div>
      </Section>

      {/* Services */}
      <Section id="studio-services" className="border-t border-line">
        <div className="space-y-20 sm:space-y-28">
          <div className="space-y-10 sm:space-y-14">
            <Kicker>{offer.label}</Kicker>
            <div className="max-w-3xl space-y-5">
              <H2 title={offer.scene.title} accent={offer.scene.accent} />
              <p className="text-muted text-lg leading-relaxed max-w-xl">{offer.scene.sub}</p>
            </div>
            <TalkScene scene={offer.scene} />
          </div>
          {offer.items.map((s, i) => (
            <div key={s.n} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}
              >
                <div className="relative aspect-[16/10] rounded-[1.5rem] overflow-hidden border border-line bg-card">
                  <Pic img={s.image} className="absolute inset-0 w-full h-full object-cover" />
                </div>
              </motion.div>
              <div className={`lg:col-span-5 space-y-6 ${i % 2 ? 'lg:order-1' : ''}`}>
                <p className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-accent">{s.n}</span>
                  <span className="label">{s.name}</span>
                </p>
                <WordReveal as="h3" text={s.title} accent={s.accent} className="font-display text-4xl sm:text-6xl leading-[1] tracking-tight text-fg" />
                <Stagger as="ul" className="space-y-3" gap={0.05}>
                  {s.points.map((p) => (
                    <motion.li key={p} variants={item} className="flex gap-3 text-fg">
                      <HiCheck className="text-accent shrink-0 mt-1" /> {p}
                    </motion.li>
                  ))}
                </Stagger>
              </div>
            </div>
          ))}
          <div className="flex justify-center">
            <Link to="/work?type=web" className="group inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-bold hover:border-accent/60 transition-colors">
              See websites we've built
              <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </Section>

      {/* Packages */}
      <Section id="studio-packages" className="border-t border-line">
        <div className="space-y-12">
          <div className="space-y-5">
            <Kicker>{packages.label}</Kicker>
            <H2 title={packages.title} accent={packages.accent} />
          </div>
          <Stagger className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {packages.items.map((p) => (
              <Focus key={p.name} className="h-full">
              <motion.article
                {...spot}
                variants={item}
                className={`spot h-full relative rounded-[1.75rem] border p-7 sm:p-8 flex flex-col gap-6 ${p.featured ? 'border-accent bg-accent/[0.05]' : 'border-line bg-card/60'}`}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-7 px-3 py-1 rounded-full bg-accent text-white text-[12px] font-bold uppercase tracking-[0.12em]">Most popular</span>
                )}
                <div className="space-y-2">
                  <h3 className="font-display text-3xl sm:text-4xl text-fg leading-tight">{p.name}</h3>
                  <p className="text-sm text-muted">{p.text}</p>
                </div>
                <div className="pb-6 border-b border-line">
                  <p className="label">Starting from</p>
                  <p className="mt-1 font-display text-6xl text-fg leading-none">
                    {p.price}
                    {p.unit && <span className="font-sans text-base text-muted ml-1">{p.unit}</span>}
                  </p>
                </div>
                <ul className="space-y-3 text-sm text-fg">
                  {p.points.map((x) => (
                    <li key={x} className="flex gap-3"><HiCheck className="text-accent shrink-0 mt-0.5" /> {x}</li>
                  ))}
                </ul>
                <a
                  href="#free-mockup"
                  onClick={() => setPrefill({ from: 'studio-package', message: `Package: ${p.name} (starting from ${p.price}${p.unit || ''}).` })}
                  className={`group mt-auto inline-flex items-center justify-center gap-2 h-12 rounded-full text-sm font-bold transition ${p.featured ? 'bg-accent text-white hover:brightness-110' : 'border border-line text-fg hover:border-accent/60'}`}
                >
                  Get started
                  <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </motion.article>
              </Focus>
            ))}
          </Stagger>
          <p className="text-sm text-muted">{packages.note}</p>
        </div>
      </Section>

      {/* How it works */}
      <Section id="process" className="border-t border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-4 space-y-5">
            <Kicker>{howItWorks.label}</Kicker>
            <H2 title={howItWorks.title} accent={howItWorks.accent} />
          </div>
          <div className="lg:col-span-8">
            <Terminal command={howItWorks.command} steps={howItWorks.steps} />
          </div>
        </div>
      </Section>

      {/* Free mockup */}
      <Section id="free-mockup" className="border-t border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <Kicker>{mockup.label}</Kicker>
            <WordReveal text={mockup.title} accent={mockup.accent} className="font-display text-4xl sm:text-6xl leading-[1] tracking-tight text-fg" />
          </div>
          <div className="lg:col-span-7">
            <MockupForm needs={mockup.needs} success={mockup.success} />
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section id="studio-faq" className="border-t border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-5">
            <Kicker>{faq.label}</Kicker>
            <H2 title={faq.title} accent={faq.accent} />
          </div>
          <div className="lg:col-span-8">
            <Faq items={faq.items} />
          </div>
        </div>
      </Section>

      {/* Contact strip */}
      <Section id="studio-contact" className="border-t border-line">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <H2 title={contactStrip.title} accent={contactStrip.accent} />
          <div className="flex flex-wrap gap-3">
            <a href={callHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-accent text-white font-bold hover:brightness-110 transition">
              Book a call <HiArrowUpRight />
            </a>
            <a href={page.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-bold hover:border-accent/60 transition-colors">
              LinkedIn <HiArrowUpRight />
            </a>
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-line text-fg font-bold hover:border-accent/60 transition-colors break-all">
              {contact.email}
            </a>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default StudioPage;
