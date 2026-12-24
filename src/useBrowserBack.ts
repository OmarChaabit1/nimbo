import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const WEB = Platform.OS === 'web' && typeof window !== 'undefined';
const mark = (depth: number) => ({ nimbo: depth });

/**
 * On the web, the browser's back button leaves the open screen instead of the site.
 * `depth` is how many screens are open above the path; `up` closes the top one.
 */
export function useBrowserBack(depth: number, up: () => void) {
  const now = useRef(depth); // screens open in the app
  const added = useRef(0); // entries we added to the browser's history
  const close = useRef(up);

  useEffect(() => {
    close.current = up;
  }, [up]);

  useEffect(() => {
    if (!WEB) return;
    window.history.replaceState(mark(0), '');
    const onPop = () => {
      const at: number = window.history.state?.nimbo ?? 0;
      added.current = at;
      if (at < now.current) close.current();
      else if (at > now.current) window.history.go(now.current - at); // "forward": a closed screen stays closed
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    now.current = depth;
    if (!WEB) return;
    if (depth < added.current) window.history.go(depth - added.current);
    while (added.current < depth) window.history.pushState(mark(++added.current), '');
    added.current = depth;
  }, [depth]);
}
