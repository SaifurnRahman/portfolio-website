// Hands a pre-written message from one part of the site (the hoodie hero, a
// package card) to the contact form. Nothing is sent: it only fills the form.
const KEY = 'sh-prefill';
const EVENT = 'sh:prefill';

export function setPrefill(detail) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(detail));
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail }));
}

export function takePrefill() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function onPrefill(fn) {
  const h = (e) => fn(e.detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
