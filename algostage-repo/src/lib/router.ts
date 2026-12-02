import { useSyncExternalStore } from 'react';

/** Minimal hash router: "#/practice/two-sum" -> ["practice", "two-sum"]. Shareable, no server config needed. */
function readSegments(): string[] {
  const hash = typeof window === 'undefined' ? '' : window.location.hash;
  return hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .split('/')
    .filter(Boolean)
    .map((s) => decodeURIComponent(s));
}

let cached = readSegments();
let cachedKey = cached.join('/');

function subscribe(cb: () => void) {
  const handler = () => {
    const next = readSegments();
    const key = next.join('/');
    if (key !== cachedKey) {
      cached = next;
      cachedKey = key;
    }
    cb();
  };
  window.addEventListener('hashchange', handler);
  return () => window.removeEventListener('hashchange', handler);
}

export function useRoute(): string[] {
  return useSyncExternalStore(subscribe, () => cached, () => cached);
}

export function navigate(path: string): void {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function href(path: string): string {
  return `#${path.startsWith('/') ? path : `/${path}`}`;
}
