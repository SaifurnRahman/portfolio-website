import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

// Words rise one by one from behind a mask. `accent` is orange and slanted.
export const WordReveal = ({ as: Tag = 'h2', text = '', accent = '', className = '', delay = 0, immediate = false }) => {
  const reduce = useReducedMotion();
  const words = [
    ...text.split(' ').filter(Boolean).map((w) => ({ w, a: false })),
    ...accent.split(' ').filter(Boolean).map((w) => ({ w, a: true })),
  ];
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '-60px' } };
  return (
    <Tag className={className}>
      <motion.span initial={reduce ? false : 'hide'} {...trigger} transition={{ staggerChildren: 0.045, delayChildren: delay }} className="inline">
        {words.map(({ w, a }, i) => (
          <React.Fragment key={i}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
              <motion.span
                variants={{ hide: { y: '105%' }, show: { y: 0, transition: { duration: 0.55, ease } } }}
                className={`inline-block ${a ? 'slant text-accent' : ''}`}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 && ' '}
          </React.Fragment>
        ))}
      </motion.span>
    </Tag>
  );
};

// Small label + line, like the site's SectionHeading kicker.
export const Kicker = ({ children, index }) => (
  <div className="flex items-center gap-3">
    {index && <span className="font-mono text-xs text-accent">{index}</span>}
    <span className="h-px w-8 bg-line" />
    <span className="label">{children}</span>
  </div>
);

// Children rise in with a stagger.
export const Stagger = ({ children, className = '', as = 'div', gap = 0.07 }) => {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      initial={reduce ? false : 'hide'}
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ staggerChildren: gap }}
      className={className}
    >
      {children}
    </M>
  );
};

export const item = {
  hide: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};
