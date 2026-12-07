import dataScreenCss from './data-screens.css?inline';

const STYLE_ID = 'org-shared-feature-data-screens';
let lastInjectedCss = '';

export function ensureDataScreenStyles(): void {
  if (typeof document === 'undefined' || lastInjectedCss === dataScreenCss) {
    return;
  }

  const existing = document.getElementById(STYLE_ID);
  if (existing) {
    existing.textContent = dataScreenCss;
    lastInjectedCss = dataScreenCss;
    return;
  }

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = dataScreenCss;
  document.head.appendChild(style);
  lastInjectedCss = dataScreenCss;
}
