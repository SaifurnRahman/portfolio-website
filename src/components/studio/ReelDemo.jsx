import React, { useState } from 'react';
import ReelCarousel from './ReelCarousel';

// PREVIEW ONLY: lets Saif compare the three looks. Remove once one is chosen.
const LOOKS = [['arc', 'A'], ['ring', 'B'], ['stage', 'C']];

const ReelDemo = ({ items }) => {
  const [look, setLook] = useState(() => {
    const q = new URLSearchParams(window.location.search).get('look');
    return (LOOKS.find(([, l]) => l === q?.toUpperCase()) || LOOKS[0])[0];
  });
  return (
    <div className="space-y-8">
      <div className="flex justify-center gap-2" role="group" aria-label="Preview: choose a look">
        {LOOKS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setLook(k)} aria-pressed={look === k} className={`h-11 px-5 rounded-full text-sm font-bold ${look === k ? 'bg-accent text-white' : 'border border-line text-fg'}`}>
            Design {l}
          </button>
        ))}
      </div>
      <ReelCarousel key={look} variant={look} items={items} />
    </div>
  );
};

export default ReelDemo;
