"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import SmoothScroll from "@/components/SmoothScroll";
import Overlay from "@/components/ui/Overlay";
import Hud from "@/components/ui/Hud";
import Loader from "@/components/ui/Loader";
import AudioController from "@/components/ui/AudioController";
import ReducedMotionFallback from "@/components/ui/ReducedMotionFallback";
import { CHAPTER_COUNT, VH_PER_CHAPTER } from "@/lib/chapters";

const Experience = dynamic(() => import("@/components/canvas/Experience"), { ssr: false });

export default function Home() {
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (reducedMotion === null) {
    return <div className="fixed inset-0 bg-[#120e33]" aria-hidden="true" />;
  }

  if (reducedMotion) {
    return <ReducedMotionFallback />;
  }

  return (
    <SmoothScroll>
      <Loader />
      <Experience />
      {/* the dolly track — scroll distance is story distance */}
      <div style={{ height: `${CHAPTER_COUNT * VH_PER_CHAPTER}vh` }} aria-hidden="true" />
      <Overlay />
      <Hud />
      <AudioController />
      <div className="grain" aria-hidden="true" />
    </SmoothScroll>
  );
}
