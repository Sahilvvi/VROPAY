"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";

/**
 * The threshold. A breathing sigil and a slow count while the world
 * is born — then it dissolves and the journey begins.
 */
export default function Loader() {
  const ready = useApp((s) => s.ready);
  const entered = useApp((s) => s.entered);
  const setEntered = useApp((s) => s.setEntered);
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const start = useRef<number>(0);

  useEffect(() => {
    start.current = performance.now();
    let raf = 0;
    const tick = () => {
      const elapsed = performance.now() - start.current;
      setPct((prev) => {
        // approach 90 on a fixed cadence, complete only when the canvas is live
        const target = ready ? 100 : Math.min(90, (elapsed / 2200) * 90);
        const next = prev + (target - prev) * 0.06;
        return next > 99.4 ? 100 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => {
    if (pct >= 100 && !leaving) setLeaving(true);
  }, [pct, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setEntered(true), 1100);
    return () => clearTimeout(t);
  }, [leaving, setEntered]);

  if (entered) return null;

  return (
    <div
      aria-label="Loading the experience"
      role="status"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#120e33] transition-opacity duration-1000 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* breathing sigil */}
      <div className="relative w-24 h-24 mb-10" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border border-amber-200/30 animate-sigil-slow" />
        <div className="absolute inset-3 rounded-full border border-violet-300/30 animate-sigil-fast" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="block w-2 h-2 rounded-full bg-amber-100 shadow-[0_0_24px_8px_rgba(255,220,150,0.45)] animate-pulse" />
        </div>
      </div>

      <p className="font-display text-xl tracking-[0.3em] text-white/85 mb-2">ourdearfaith</p>
      <p className="text-[10px] tracking-[0.45em] uppercase text-white/40 mb-8">
        A journey toward conscious living
      </p>

      <div className="w-40 h-px bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-200 to-violet-300 transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
      <p className="mt-4 text-[10px] tracking-[0.35em] text-white/35 tabular-nums">
        {Math.floor(pct)}%
      </p>
    </div>
  );
}
