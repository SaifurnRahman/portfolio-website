import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Shirt, Play } from 'lucide-react';

// Brands / Studio switch. Two real links (works without JS); with JS the
// orange knob slides first, then the page changes inside a view transition.
const MODES = [
  { key: 'brands', label: 'Brands', to: '/', Icon: Shirt },
  { key: 'studio', label: 'Studio', to: '/studio', Icon: Play },
];

export const currentMode = (pathname, search) =>
  pathname.startsWith('/studio') || /type=(web|studio)/.test(search) ? 'studio' : 'brands';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// size "full" shows the labels; "compact" shows icons only (small phones).
const ModeSwitch = ({ size = 'auto', onNavigate, className = '' }) => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const mode = currentMode(pathname, search);
  const [knob, setKnob] = useState(mode);
  useEffect(() => setKnob(mode), [mode]);

  const go = (e, m) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let new-tab clicks through
    e.preventDefault();
    onNavigate?.();
    if (m.key === mode) return;
    setKnob(m.key);
    const nav = () => navigate(m.to, { viewTransition: true });
    if (reduced()) nav();
    else setTimeout(nav, 280);
  };

  const showLabel =
    size === 'full' ? 'inline' : size === 'compact' ? 'hidden' : 'hidden sm:inline lg:hidden xl:inline';

  return (
    <nav aria-label="Switch between Brands and Studio" className={`group/ms relative ${className}`}>
      <div className="relative grid grid-cols-2 items-center h-10 p-1 rounded-full border border-line bg-card/60">
        {/* knob */}
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-accent shadow-[0_6px_18px_-6px] shadow-accent/0 group-hover/ms:shadow-accent/70 transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none"
          style={{ transform: knob === 'studio' ? 'translateX(100%)' : 'translateX(0)' }}
        />
        {MODES.map((m) => {
          const on = knob === m.key;
          return (
            <Link
              key={m.key}
              to={m.to}
              onClick={(e) => go(e, m)}
              aria-current={mode === m.key ? 'page' : undefined}
              aria-label={m.label}
              className={`relative z-10 inline-flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-full font-sans text-[11px] font-bold uppercase tracking-[0.14em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                on ? 'text-[#130F0B]' : 'text-muted hover:text-fg'
              }`}
            >
              <m.Icon size={13} strokeWidth={2.2} aria-hidden="true" />
              <span className={showLabel}>{m.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default ModeSwitch;
