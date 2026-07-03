"use client";

import { useEffect, useRef } from "react";
import { CHAPTERS, CHAPTER_COUNT, type Chapter } from "@/lib/chapters";
import { useApp } from "@/lib/store";

/**
 * The narrative layer. Each chapter's words live in a fixed, full-screen
 * frame whose opacity and drift are driven directly from the damped
 * scroll value — no React re-renders, just silk.
 */

function visibility(local: number, index: number) {
  // fade in over the first quarter, fade out over the last quarter;
  // the first chapter starts visible and the invitation never leaves
  const fadeIn = index === 0 ? 1 : smooth01((local - 0.14) / 0.2);
  const fadeOut = index === CHAPTER_COUNT - 1 ? 1 : 1 - smooth01((local - 0.72) / 0.2);
  return Math.min(fadeIn, fadeOut);
}

function smooth01(v: number) {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
}

function ChapterBlock({ chapter, index }: { chapter: Chapter; index: number }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(
    () =>
      useApp.subscribe(
        (s) => s.smooth,
        (smoothP) => {
          const el = ref.current;
          if (!el) return;
          const local = smoothP * CHAPTER_COUNT - index;
          if (local < -0.3 || local > 1.3) {
            if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
            return;
          }
          const v = visibility(local, index);
          el.style.visibility = v <= 0.001 ? "hidden" : "visible";
          el.style.opacity = v.toFixed(3);
          const drift = (1 - v) * 30 * (local > 0.5 ? -1 : 1);
          el.style.transform = `translateY(${drift.toFixed(1)}px)`;
        },
        { fireImmediately: true }
      ),
    [index]
  );

  const isHero = index === 0;
  const isFinal = index === CHAPTER_COUNT - 1;
  const side = isHero || isFinal ? "center" : index % 2 === 1 ? "end" : "start";

  return (
    <section
      ref={ref}
      aria-label={chapter.kicker}
      className={`fixed inset-0 flex flex-col justify-center pl-6 pr-12 sm:px-16 lg:px-28 pointer-events-none ${
        side === "center" ? "items-center text-center" : side === "end" ? "items-end text-right" : "items-start text-left"
      }`}
      style={{ opacity: index === 0 ? 1 : 0, willChange: "opacity, transform" }}
    >
      <div
        className={`max-w-xl px-8 py-10 -mx-8 ${chapter.ui.card}`}
        style={{
          background:
            "radial-gradient(ellipse 78% 64% at center, rgba(8,6,28,0.72), rgba(8,6,28,0.38) 55%, transparent 78%)",
        }}
      >
        <p className="kicker mb-3" style={{ color: chapter.palette.accent }}>
          {chapter.kicker}
        </p>
        <div
          className={`h-px w-14 mb-5 ${side === "center" ? "mx-auto" : side === "end" ? "ml-auto" : ""}`}
          style={{
            background: `linear-gradient(90deg, transparent, ${chapter.palette.accent}, transparent)`,
          }}
          aria-hidden="true"
        />
        {isHero ? (
          <>
            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-light leading-[1.04] text-glow">
              ourdearfaith
            </h1>
            <p className="font-display text-xl sm:text-2xl mt-6 text-white/85 italic">
              {chapter.title}
            </p>
          </>
        ) : (
          <h2
            className={`font-display text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.08] text-glow ${chapter.ui.title}`}
          >
            {chapter.title}
          </h2>
        )}
        <p className="mt-6 text-sm sm:text-base leading-relaxed text-white/65 font-light">
          {chapter.body}
        </p>
        {chapter.points && (
          <ul className={`mt-7 space-y-2.5 ${side === "end" ? "text-right" : "text-left"}`}>
            {chapter.points.map((pt) => (
              <li key={pt} className="text-xs sm:text-sm tracking-wide text-white/55 font-light">
                <span style={{ color: chapter.palette.accent }} className="mr-2">
                  ✦
                </span>
                {pt}
              </li>
            ))}
          </ul>
        )}
        {isFinal && (
          <div className="mt-10 pointer-events-auto">
            <a
              href="#begin"
              onClick={(e) => e.preventDefault()}
              className="cta group inline-flex items-center gap-3 rounded-full border border-amber-200/40 bg-amber-100/5 px-9 py-4 text-sm tracking-[0.25em] uppercase text-amber-100 backdrop-blur-sm transition-all duration-500 hover:bg-amber-100/15 hover:border-amber-200/80 hover:shadow-[0_0_50px_rgba(255,220,150,0.35)]"
            >
              Begin Your Journey
              <span className="transition-transform duration-500 group-hover:translate-x-1.5">→</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Overlay() {
  return (
    <main aria-label="ourdearfaith — a journey toward conscious living">
      {CHAPTERS.map((c, i) => (
        <ChapterBlock key={c.id} chapter={c} index={i} />
      ))}
    </main>
  );
}
