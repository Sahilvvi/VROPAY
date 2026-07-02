"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { useApp } from "@/lib/store";

/**
 * Lenis-powered inertial scrolling. The page body is a tall empty track;
 * all motion is derived from normalized progress written into the store.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const setProgress = useApp((s) => s.setProgress);
  const registerScrollTo = useApp((s) => s.registerScrollTo);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", (l: Lenis) => {
      setProgress(l.limit > 0 ? l.scroll / l.limit : 0);
    });

    registerScrollTo((p: number) => {
      lenis.scrollTo(p * lenis.limit, { duration: 2.2 });
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [setProgress, registerScrollTo]);

  return <>{children}</>;
}
