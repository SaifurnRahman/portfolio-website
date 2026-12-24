import { useEffect, useRef, useState } from 'react';

// Decides whether a 3D section may run: real WebGL, a big enough screen,
// motion allowed. Then loads three.js only once the section is near view,
// and tells the scene when it is on or off screen so it can pause.
export const canRun3D = (minWidth = 1024) => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia(`(min-width: ${minWidth}px)`).matches) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

export const useThreeStage = (build, { minWidth = 1024 } = {}) => {
  const mount = useRef(null);
  const [ready, setReady] = useState(false);
  const [enabled] = useState(() => canRun3D(minWidth));

  useEffect(() => {
    const el = mount.current;
    if (!el || !enabled) return;
    let stop = () => {};
    let visible = false;
    let started = false;
    const setVisible = (v) => { visible = v; };

    const io = new IntersectionObserver(
      async ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !started) {
          started = true;
          const THREE = await import('three');
          stop = await build({ THREE, el, isVisible: () => visible && !document.hidden, onReady: () => setReady(true) });
        }
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return { mount, ready, enabled };
};
