import tokensCss from './tokens.css?inline';

const injectedCssById = new Map<string, string>();

/**
 * Injects or updates a CSS string in `document.head` keyed by `id`.
 * Updating existing `<style>` text keeps Vite HMR working when CSS files change.
 */
export function injectSharedUiStyles(id: string, cssText: string): void {
  if (typeof document === 'undefined' || injectedCssById.get(id) === cssText) {
    return;
  }

  const existing = document.head.querySelector<HTMLStyleElement>(
    `style[data-org-shared-ui="${id}"]`,
  );
  if (existing) {
    existing.textContent = cssText;
    injectedCssById.set(id, cssText);
    return;
  }

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-org-shared-ui', id);
  styleEl.textContent = cssText;
  document.head.appendChild(styleEl);
  injectedCssById.set(id, cssText);
}

/**
 * Ensures the base design tokens stylesheet is mounted and up to date.
 */
export function ensureSharedUiTokens(): void {
  injectSharedUiStyles('tokens', tokensCss);
}

ensureSharedUiTokens();
