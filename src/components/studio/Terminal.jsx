import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';

// "How it works" as a terminal: the command types on scroll, then the
// steps tick on one by one.
const Terminal = ({ command, steps }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? command.length : 0);
  const [done, setDone] = useState(reduce ? steps.length : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= command.length) {
        clearInterval(t);
        steps.forEach((_, k) => setTimeout(() => setDone(k + 1), 350 + k * 380));
      }
    }, 32);
    return () => clearInterval(t);
  }, [inView, reduce, command.length, steps]);

  return (
    <div ref={ref} className="rounded-[1.5rem] border border-[#2B231E] bg-[#0D0A07] text-[#F0EAE4] overflow-hidden shadow-2xl shadow-black/30">
      <div className="flex items-center gap-2 px-5 h-11 border-b border-[#2B231E]">
        <span className="w-3 h-3 rounded-full bg-[#3a2f27]" />
        <span className="w-3 h-3 rounded-full bg-[#3a2f27]" />
        <span className="w-3 h-3 rounded-full bg-[#3a2f27]" />
        <span className="ml-3 font-mono text-[11px] text-[#7d736b]">studio — zsh</span>
      </div>
      <div className="p-6 sm:p-9 font-mono text-sm sm:text-base">
        <p aria-label={command}>
          <span aria-hidden="true">
            {command.slice(0, typed)}
            <span className={`inline-block w-2 h-[1.1em] align-[-0.15em] bg-[#F97316] ml-0.5 ${typed >= command.length && done >= steps.length ? 'animate-pulse' : ''}`} />
          </span>
        </p>
        <ol className="mt-7 space-y-4">
          {steps.map((s, i) => {
            const on = i < done;
            return (
              <li key={s.t} className={`flex items-center gap-4 transition-all duration-500 ${on ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`}>
                <span className="w-6 h-6 rounded-full border border-[#F97316]/60 text-[#F97316] flex items-center justify-center shrink-0">
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-[#7d736b]">{i + 1}</span>
                <span className="text-[#F0EAE4]">{s.t}</span>
                {s.big && <span className="font-display italic text-[#F97316] text-5xl sm:text-6xl leading-none -my-3">{s.big}</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

export default Terminal;
