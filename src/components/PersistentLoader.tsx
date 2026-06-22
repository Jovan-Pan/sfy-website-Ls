"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Dynamic import supaya gak SSR (Canvas gak bisa render di server)
const DimsumLoader = dynamic(() => import("@/components/3d/DimsumLoader"), {
  ssr: false,
  loading: () => null,
});

/**
 * Persistent loading overlay for first page load.
 * - Shows 3D dimsum scene immediately on mount
 * - Locks body scroll (overflow hidden + height 100vh)
 * - Prevents wheel, keyboard, touch scroll
 * - Dismisses when window 'load' event fires (or 6s fallback)
 * - Min display: 2.2s
 * - Smooth fade out
 */
export default function PersistentLoader() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Lock scroll immediately
    const originalOverflow = document.body.style.overflow;
    const originalHeight = document.body.style.height;

    document.body.style.overflow = "hidden";
    document.body.style.height = "100vh";

    // Force scroll to top on page load (fix browser restoring scroll position)
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const startTime = Date.now();
    const minDuration = 4000;

    const dismiss = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDuration - elapsed);

      setTimeout(() => {
        setFadeOut(true);
        // After fade-out animation (600ms), unmount + restore scroll
        // NOTE: do NOT scroll to top here — user may have scrolled during loader.
        setTimeout(() => {
          document.body.style.overflow = originalOverflow;
          document.body.style.height = originalHeight;
          setVisible(false);
        }, 600);
      }, remaining);
    };

    if (document.readyState === "complete") {
      dismiss();
      return;
    }

    const onLoad = () => dismiss();
    window.addEventListener("load", onLoad, { once: true });
    const fallback = setTimeout(dismiss, 6000);

    return () => {
      window.removeEventListener("load", onLoad);
      clearTimeout(fallback);
      document.body.style.overflow = originalOverflow;
      document.body.style.height = originalHeight;
    };
  }, []);

  // Prevent keyboard scroll
  useEffect(() => {
    if (!visible) return;
    const preventScroll = (e: KeyboardEvent) => {
      const blocked = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End", " "];
      if (blocked.includes(e.key)) {
        e.preventDefault();
        return false;
      }
    };
    window.addEventListener("keydown", preventScroll, { passive: false });
    return () => window.removeEventListener("keydown", preventScroll);
  }, [visible]);

  // Prevent wheel scroll
  useEffect(() => {
    if (!visible) return;
    const preventWheel = (e: WheelEvent) => {
      e.preventDefault();
      return false;
    };
    window.addEventListener("wheel", preventWheel, { passive: false });
    return () => window.removeEventListener("wheel", preventWheel);
  }, [visible]);

  // Prevent touch scroll (except pinch zoom for accessibility)
  useEffect(() => {
    if (!visible) return;
    const preventTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) return;
      e.preventDefault();
      return false;
    };
    document.addEventListener("touchmove", preventTouch, { passive: false });
    return () => document.removeEventListener("touchmove", preventTouch);
  }, [visible]);

  if (!visible) return null;

  return <DimsumLoader visible={!fadeOut ? true : true} />;
}
