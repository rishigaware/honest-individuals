/**
 * The site's pages. Each one has its own URL; the navbar, footer and buttons switch between
 * them without reloading (History API), and the browser's back/forward buttons work.
 * Unknown URLs show the Home page. To add a page: add it here and render it in App.jsx.
 */
import { useCallback, useEffect, useState } from 'react';

export const PAGES = [
  { id: 'home', path: '/', title: 'Home' },
  { id: 'services', path: '/services', title: 'Services' },
  { id: 'process', path: '/process', title: 'Process' },
  { id: 'cybersecurity', path: '/security', title: 'Security' },
  { id: 'career-hub', path: '/careers', title: 'Careers' },
  { id: 'trust', path: '/trust', title: 'Trust' },
  { id: 'portfolio', path: '/portfolio', title: 'Portfolio' },
  { id: 'contact', path: '/contact', title: 'Contact' },
];

const pageById = (id) => PAGES.find((page) => page.id === id) || PAGES[0];

/** URL path of a page, e.g. pathOf('cybersecurity') → '/security' */
export const pathOf = (id) => pageById(id).path;

/** Browser-tab title for a page */
export const titleOf = (id, siteTitle) => (id === 'home' ? siteTitle : `${pageById(id).title} | Honest Individuals`);

/** Page id for a URL path (a trailing slash is ignored; unknown paths → home) */
export function pageFromPath(pathname) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return (PAGES.find((page) => page.path === clean) || PAGES[0]).id;
}

/** True for a normal left click; ctrl/cmd/shift/middle clicks keep the browser's own behaviour (new tab…) */
export const isPlainClick = (e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

/** The current page id, and navigate(id) to go to another page. */
export function usePageRouter() {
  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setPage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((id) => {
    const path = pathOf(id);
    if (window.location.pathname !== path || window.location.hash) window.history.pushState(null, '', path);
    setPage(pageById(id).id);
  }, []);

  return [page, navigate];
}
