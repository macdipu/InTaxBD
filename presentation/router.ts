import type React from 'react';
// Tiny path router: "/" is the landing page, "/calculator" is the tax calculator.
// Real paths (not #hashes) so each page can be indexed by search engines and shared.
export const CALC_PATH = '/calculator';

export const isCalcPath = () => window.location.pathname.replace(/\/+$/, '') === CALC_PATH;

/** Go to a path, optionally with a #section, without reloading. */
export const navigate = (to: string) => {
  const url = new URL(to, window.location.origin);
  window.history.pushState({}, '', url.pathname + url.hash);
  window.dispatchEvent(new Event('intaxbd:nav'));
};

/** Click handler for <a href="/calculator">: let new-tab clicks through, otherwise navigate in place. */
export const linkClick = (to: string) => (e: React.MouseEvent) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  navigate(to);
};
