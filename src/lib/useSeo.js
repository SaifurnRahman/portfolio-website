import { useEffect } from 'react';
import data from '../data/portfolio.json';

// Keep <title> and meta in step when someone navigates to a page inside the app.
// (studio.html / about.html carry the same tags for crawlers and link previews.)
const setSeo = ({ title, description }) => {
  document.title = title;
  ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']
    .forEach((q) => document.querySelector(q)?.setAttribute('content', description));
  ['meta[property="og:title"]', 'meta[name="twitter:title"]']
    .forEach((q) => document.querySelector(q)?.setAttribute('content', title));
};

const useSeo = (seo) => {
  useEffect(() => {
    setSeo(seo);
    return () => setSeo(data.seo); // back to the homepage tags when leaving
  }, [seo]);
};

export default useSeo;
