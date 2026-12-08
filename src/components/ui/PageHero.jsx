import React from 'react';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

// Shared top of the standalone pages (/work, /packages, /contact).
const PageHero = ({ label, title, accent, sub, children }) => (
  <div className="space-y-6">
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex items-center gap-3">
      <span className="h-px w-8 bg-line" />
      <span className="label">{label}</span>
    </motion.div>
    <motion.h1
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.1, ease }}
      className="font-display text-[clamp(3rem,10vw,7.5rem)] leading-[0.95] tracking-tight text-fg"
    >
      {title} <em className="text-accent">{accent}</em>
    </motion.h1>
    {sub && (
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="text-muted text-lg leading-relaxed max-w-2xl">
        {sub}
      </motion.p>
    )}
    {children}
  </div>
);

export default PageHero;
