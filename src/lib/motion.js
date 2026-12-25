import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';

// Small, shared interaction helpers. All of them do nothing with reduced motion.

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** True on touch screens (phones, tablets): there, scroll drives the interactions. */
export function useTouch() {
  const [touch] = useState(() => typeof window !== 'undefined' && !canHover());
  return touch;
}

/**
 * Mouse light: sets --mx / --my (px) on the element so a `.spot` card can draw
 * a soft glow under the pointer. Desktop only.
 */
export function useSpotlight() {
  const reduce = useReducedMotion();
  if (reduce || !canHover()) return {};
  return {
    onPointerMove: (e) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
  };
}

/**
 * Tilt toward the mouse (desktop). Returns handlers plus a style for the
 * element; the rotation is written to CSS variables so React doesn't re-render.
 */
export function useTilt(max = 6) {
  const reduce = useReducedMotion();
  if (reduce || !canHover()) return { handlers: {}, style: undefined };
  return {
    handlers: {
      onPointerMove: (e) => {
        if (e.pointerType !== 'mouse') return;
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      },
      onPointerLeave: (e) => {
        e.currentTarget.style.setProperty('--rx', '0deg');
        e.currentTarget.style.setProperty('--ry', '0deg');
      },
    },
    style: {
      transform: 'perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
      transition: 'transform 0.25s ease-out',
    },
  };
}

/**
 * Phones: the element comes slightly forward while it's in the middle of the
 * screen, and sits back as it scrolls away. Returns a style for a motion element.
 */
export function useScrollFocus(ref) {
  const reduce = useReducedMotion();
  const touch = useTouch();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 0.45, 0.55, 1], [0.94, 1, 1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.65, 1, 1, 0.65]);
  if (reduce || !touch) return undefined;
  return { scale, opacity };
}

/** Counts a stat like "1,500+" up from 0 the first time it scrolls into view. */
export function useCountUp(value) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const m = String(value).match(/^(\D*)([\d,.]+)(.*)$/);
  const [text, setText] = useState(() => (m && !reduce ? `${m[1]}0${m[3]}` : value));
  useEffect(() => {
    if (!m || reduce || !inView) return undefined;
    const target = parseFloat(m[2].replace(/,/g, ''));
    const decimals = (m[2].split('.')[1] || '').length;
    const fmt = (n) => `${m[1]}${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: m[2].includes(',') })}${m[3]}`;
    const ctl = animate(0, target, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (n) => setText(fmt(n)) });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);
  return [ref, text];
}
