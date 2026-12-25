// Vercel Web Analytics custom events, without the npm package: the script
// tag in index.html defines window.va; until it loads, calls are queued.
export function track(name, data) {
  if (typeof window === 'undefined') return;
  window.va =
    window.va ||
    function (...args) {
      (window.vaq = window.vaq || []).push(args);
    };
  try {
    window.va('event', { name, ...(data ? { data } : {}) });
  } catch {
    /* analytics must never break the page */
  }
}
