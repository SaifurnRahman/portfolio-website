import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

// Scrolls to "#section" after a route change (e.g. "/#about" from /studio).
// Waits until the section exists and the mobile menu has released the page
// scroll lock, then scrolls. On a new page it jumps (ScrollRestoration resets
// to the top first) and re-checks once images and lazy sections have settled.
const HashScroller = () => {
  const { pathname, hash, key } = useLocation();
  const lastPath = useRef(pathname);

  useEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    if (!hash) return;

    const id = decodeURIComponent(hash.slice(1));
    const timers = [];
    let tries = 0;

    const scroll = (behavior) => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior, block: 'start' });
      return el;
    };

    const poll = setInterval(() => {
      const el = document.getElementById(id);
      const locked = document.body.style.overflow === 'hidden';
      if ((el && !locked) || ++tries > 40) {
        clearInterval(poll);
        if (!el) return;
        requestAnimationFrame(() => {
          scroll(samePage ? 'smooth' : 'auto');
          if (!samePage) {
            // Layout can still shift as images load; correct once or twice.
            [400, 1000].forEach((ms) =>
              timers.push(
                setTimeout(() => {
                  const top = document.getElementById(id)?.getBoundingClientRect().top ?? 0;
                  if (Math.abs(top) > 4) scroll('auto');
                }, ms)
              )
            );
          }
        });
      }
    }, 50);

    return () => {
      clearInterval(poll);
      timers.forEach(clearTimeout);
    };
  }, [pathname, hash, key]);

  return null;
};

export default HashScroller;
