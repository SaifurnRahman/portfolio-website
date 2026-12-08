// On /studio, nav links to shared pages open them pre-filtered for that
// audience (e.g. /work?type=web). Everywhere else they use the plain href.
export const navHref = (link, pathname) =>
  pathname === '/studio' && link.studioHref ? link.studioHref : link.href;

// A link is "current" when its path (ignoring ?query) is the page you're on.
export const isCurrent = (href, pathname) => !href.includes('#') && href.split('?')[0] === pathname;
