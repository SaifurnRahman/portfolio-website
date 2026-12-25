import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import data from '../data/portfolio.json';
import SectionHeading from './ui/SectionHeading';

const { process: defaultSteps, compare } = data;
const pad = (n) => String(n).padStart(2, '0');

// One step: its top line fills with orange as you scroll through the steps,
// and its dot lights up when the line reaches it.
const Step = ({ s, i, n, progress }) => {
  const fill = useTransform(progress, (p) => Math.min(1, Math.max(0, p * n - i)));
  const dot = useTransform(fill, (f) => (f > 0.02 ? 1.35 : 1));
  const dotBg = useTransform(fill, (f) => (f > 0.02 ? 'var(--accent)' : 'var(--line)'));
  const text = useTransform(fill, [0, 1], [0.55, 1]);
  return (
    <motion.li
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: i * 0.08 }}
      className="relative pt-6 border-t border-line"
    >
      <motion.span className="absolute -top-px left-0 right-0 h-0.5 bg-accent origin-left" style={{ scaleX: fill }} />
      <motion.span className="absolute -top-[5px] left-0 w-2.5 h-2.5 rounded-full" style={{ scale: dot, background: dotBg }} />
      <motion.div style={{ opacity: text }}>
        <p className="font-mono text-xs text-faint">{pad(i + 1)} · {s.days}</p>
        <h3 className="mt-3 font-display text-3xl text-fg">{s.title}</h3>
        <p className="mt-2 text-sm text-muted leading-relaxed">{s.text}</p>
      </motion.div>
    </motion.li>
  );
};

const Steps = ({ steps }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  // 0 when the list's top is 85% down the screen, 1 when its bottom reaches 55%.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const progress = useTransform(scrollYProgress, (p) => (reduce ? 1 : p));
  return (
    <ol ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {steps.map((s, i) => (
        <Step key={s.title} s={s} i={i} n={steps.length} progress={progress} />
      ))}
    </ol>
  );
};

// How a launch runs (4 steps on a 14-day line), then the agency comparison.
// /studio reuses it with its own steps and copy, without the comparison table.
const Process = ({
  steps = defaultSteps,
  index = '03',
  title = 'From brief to launch in',
  accent = '14 days.',
  intro = 'One studio, one timeline, no hand-offs between agencies.',
  showCompare = true,
}) => (
  <section id="process" className="relative py-16 sm:py-28 scroll-mt-20 bg-bg-soft/60 border-y border-line">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      <SectionHeading
        index={index}
        label="Process"
        title={title}
        accent={accent}
        intro={intro}
      />

      <Steps steps={steps} />

      {/* Agency vs SaifurHub */}
      {showCompare && (
      <div className="rounded-[1.75rem] border border-line bg-card/80 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="p-4 sm:p-6 text-left label font-normal w-[34%]"><span className="sr-only">Compare</span></th>
              <th className="p-4 sm:p-6 text-left label font-normal">{compare.columns[0]}</th>
              <th className="p-4 sm:p-6 text-left font-display text-xl sm:text-2xl text-accent font-normal">{compare.columns[1]}</th>
            </tr>
          </thead>
          <tbody>
            {compare.rows.map(([label, them, us]) => (
              <tr key={label} className="border-b border-line last:border-0 align-top">
                <th scope="row" className="p-4 sm:p-6 text-left font-semibold text-fg">{label}</th>
                <td className="p-4 sm:p-6 text-muted">{them}</td>
                <td className="p-4 sm:p-6 text-fg">{us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  </section>
);

export default Process;
