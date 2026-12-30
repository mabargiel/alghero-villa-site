import { useCallback, useEffect, useRef, useState } from "react";

const SLIDE_MS = 6000;
const PRELOAD_DELAY_MS = 2000;

/**
 * Steps through the hero photos in order. A photo is shown only once it has
 * loaded, and the slideshow stands still for visitors who prefer less motion.
 */
export function useHeroSlideshow(count: number, enabled: boolean) {
  const [active, setActive] = useState(0);
  // The other photos are requested a moment later, so they don't compete with
  // the first one.
  const [ready, setReady] = useState(false);
  const loaded = useRef(new Set([0]));

  useEffect(() => {
    if (count < 2) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReady(!reducedMotion.matches);
    const id = window.setTimeout(update, PRELOAD_DELAY_MS);
    reducedMotion.addEventListener("change", update);
    return () => {
      window.clearTimeout(id);
      reducedMotion.removeEventListener("change", update);
    };
  }, [count]);

  useEffect(() => {
    if (!ready || !enabled) return;
    const id = window.setInterval(() => {
      setActive((current) => {
        const next = (current + 1) % count;
        return loaded.current.has(next) ? next : current;
      });
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [ready, enabled, count]);

  const markLoaded = useCallback((index: number) => {
    loaded.current.add(index);
  }, []);

  return { active: ready ? active : 0, ready, markLoaded };
}
