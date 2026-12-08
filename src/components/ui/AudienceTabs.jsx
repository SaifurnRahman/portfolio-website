import React from 'react';
import { useSearchParams } from 'react-router';

// Two-audience switch used on /packages and /contact (?type=fashion|studio).
export const useAudience = (filters) => {
  const [params, setParams] = useSearchParams();
  const fallback = filters[0].key;
  const type = filters.some((f) => f.key === params.get('type')) ? params.get('type') : fallback;
  const pick = (key) => setParams(key === fallback ? {} : { type: key }, { replace: true, preventScrollReset: true });
  return [type, pick];
};

const AudienceTabs = ({ filters, value, onChange, label }) => (
  <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
    {filters.map((f) => {
      const on = f.key === value;
      return (
        <button
          key={f.key}
          role="tab"
          aria-selected={on}
          onClick={() => onChange(f.key)}
          className={`inline-flex items-center h-11 px-5 rounded-full border text-sm font-semibold transition-colors ${
            on ? 'bg-accent border-accent text-white' : 'border-line text-fg hover:border-accent/60'
          }`}
        >
          {f.label}
        </button>
      );
    })}
  </div>
);

export default AudienceTabs;
