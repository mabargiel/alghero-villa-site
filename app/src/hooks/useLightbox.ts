"use client";

import type { TouchEvent } from "react";
import { useCallback, useEffect, useState } from "react";

const CROSSFADE_MS = 220;
const SWIPE_THRESHOLD_PX = 50;

/**
 * Shared state for the photo lightboxes: the open photo, a crossfade to the
 * next one, arrow-key and Escape handling, and swipe gestures.
 */
export function useLightbox<T>(images: T[], onClose?: () => void) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [nextIndex, setNextIndex] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const isOpen = activeIndex !== null;
  const activeImage = isOpen ? (images[activeIndex] ?? null) : null;
  const nextImage = nextIndex === null ? null : (images[nextIndex] ?? null);

  const open = useCallback((index: number) => setActiveIndex(index), []);

  const close = useCallback(() => {
    setActiveIndex(null);
    setNextIndex(null);
    setIsTransitioning(false);
    onClose?.();
  }, [onClose]);

  const showImage = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= images.length || isTransitioning) {
        return;
      }
      setNextIndex(targetIndex);
      setIsTransitioning(true);
      globalThis.setTimeout(() => {
        setActiveIndex(targetIndex);
        setNextIndex(null);
        setIsTransitioning(false);
      }, CROSSFADE_MS);
    },
    [images.length, isTransitioning],
  );

  const showNext = useCallback(() => {
    if (activeIndex === null) return;
    showImage((activeIndex + 1) % images.length);
  }, [activeIndex, images.length, showImage]);

  const showPrev = useCallback(() => {
    if (activeIndex === null) return;
    showImage((activeIndex - 1 + images.length) % images.length);
  }, [activeIndex, images.length, showImage]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrev();
    }
    globalThis.addEventListener("keydown", onKeyDown);
    return () => globalThis.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close, showNext, showPrev]);

  const swipeHandlers = {
    onTouchStart: (event: TouchEvent) =>
      setTouchStartX(event.touches[0]?.clientX ?? null),
    onTouchEnd: (event: TouchEvent) => {
      if (touchStartX === null) return;
      const deltaX =
        (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      if (deltaX > SWIPE_THRESHOLD_PX) showPrev();
      if (deltaX < -SWIPE_THRESHOLD_PX) showNext();
      setTouchStartX(null);
    },
  };

  return {
    activeIndex,
    activeImage,
    nextImage,
    isOpen,
    isTransitioning,
    open,
    close,
    showNext,
    showPrev,
    swipeHandlers,
  };
}
