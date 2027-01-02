import React from 'react';
import FeaturedCase from './FeaturedCase';
import dalia from '../data/daliaCase.json';
import fairish from '../data/fairishCase.json';
import lowtide from '../data/lowtideStore.json';

// The three best projects, above every other sample. One full-width card and a row
// of two (everything stacked on phones). `view` picks the order for the page:
//   home    Lowtide full width, then Fairish + Dalia (clothing brands land here)
//   work    Dalia + Fairish, then Lowtide full width
//   fashion Lowtide + Fairish (Dalia is a speaker site)
const ROWS = {
  home: [[lowtide], [fairish, dalia]],
  work: [[dalia, fairish], [lowtide]],
  fashion: [[lowtide, fairish]],
};

const FeaturedPair = ({ view = 'work', className = '' }) => (
  <div className={`space-y-14 sm:space-y-20 ${className}`}>
    {ROWS[view].map((row) =>
      row.length === 1 ? (
        <FeaturedCase key={row[0].slug} project={row[0]} />
      ) : (
        <div key={row.map((p) => p.slug).join()} className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-14">
          {row.map((p) => (
            <FeaturedCase key={p.slug} project={p} compact />
          ))}
        </div>
      ),
    )}
  </div>
);

export default FeaturedPair;
