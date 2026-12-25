import React from 'react';
import FeaturedCase from './FeaturedCase';
import dalia from '../data/daliaCase.json';
import fairish from '../data/fairishCase.json';

// The two best projects, side by side above every other sample (stacked on phones).
// `first` picks which one leads: Fairish for clothing brands, Dalia elsewhere.
const FeaturedPair = ({ first = 'dalia', className = '' }) => {
  const pair = first === 'fairish' ? [fairish, dalia] : [dalia, fairish];
  return (
    <div className={`grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-14 ${className}`}>
      {pair.map((p) => (
        <FeaturedCase key={p.slug} project={p} compact />
      ))}
    </div>
  );
};

export default FeaturedPair;
