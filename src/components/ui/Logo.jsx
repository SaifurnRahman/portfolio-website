import React from 'react';

// Full SaifurHub lockup. Cream wordmark in the dark theme, near-black in the light theme.
// Files live in /public/brand (logo kit, Nov 2026). Never recolor or stretch.
const Logo = ({ className = 'h-9' }) => (
  <span className={`relative inline-block ${className}`}>
    <img
      src="/brand/saifurhub-logo-black-transparent.svg"
      alt="SaifurHub Brand Studio"
      className="h-full w-auto dark:hidden"
    />
    <img
      src="/brand/saifurhub-logo-cream-transparent.svg"
      alt="SaifurHub Brand Studio"
      className="h-full w-auto hidden dark:block"
    />
  </span>
);

export default Logo;
