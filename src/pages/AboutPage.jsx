import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { HiArrowUpRight, HiArrowRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import Studio from '../components/Studio';
import ProofStrip from '../components/ProofStrip';
import Magnetic from '../components/ui/Magnetic';
import useSeo from '../lib/useSeo';

const { aboutPage: page, studio, proof } = data;
const ease = [0.22, 1, 0.36, 1];

// /about — Saif and the team. Linked from the nav, the homepage and /studio.
const AboutPage = () => {
  useSeo(page.seo);

  return (
    <div id="about-page">
      {/* Hero */}
      <section className="relative pt-16 sm:pt-28 pb-6 sm:pb-10">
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
            <span className="label">{page.label}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="mt-8 font-display text-[clamp(2.4rem,10vw,7.5rem)] leading-[0.95] tracking-tight text-fg"
          >
            <span className="block">{page.lines[0]}</span>
            <em className="block text-accent">{page.accent}</em>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease }}
            className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <p className="text-muted text-lg sm:text-xl leading-relaxed max-w-xl">{page.sub}</p>
            <Magnetic>
              <Link to="/#contact" className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25">
                Start a project
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </Magnetic>
          </motion.div>
        </div>
      </section>

      {/* Founder + team */}
      <Studio variant="full" />

      <ProofStrip stats={proof.stats.slice(0, 2).concat({ value: '2021', label: 'Designing and building since' })} note="Clients across the US, UK, Canada, Australia and Europe" />

      {/* Where to go next */}
      <section className="relative py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="label">What we do</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {page.paths.map((p, i) => (
              <motion.div
                key={p.href}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <Link
                  to={p.href}
                  className="group flex h-full flex-col justify-between gap-10 rounded-[1.75rem] border border-line bg-card/70 p-7 sm:p-9 hover:border-accent/60 transition-colors"
                >
                  <span className="label">{p.label}</span>
                  <div className="space-y-2">
                    <h2 className="font-display text-4xl sm:text-5xl text-fg leading-none flex items-center gap-3">
                      {p.title}
                      <HiArrowRight className="text-2xl text-accent group-hover:translate-x-1 transition-transform" />
                    </h2>
                    <p className="text-muted">{p.text}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
