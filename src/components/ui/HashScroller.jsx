import { useEffect } from 'react';
import { useLocation } from 'react-router';

// Scrolls to "#section" after a route change (e.g. "/#about" from /studio),
// retrying briefly because the target section may not have rendered yet.
const HashScroller = () => {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(id);
      if (el || ++tries > 20) {
        clearInterval(timer);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
    return () => clearInterval(timer);
  }, [pathname, hash, key]);
  return null;
};

export default HashScroller;
