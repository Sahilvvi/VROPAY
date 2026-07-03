"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS, chapterCenter } from "@/lib/chapters";
import { useApp } from "@/lib/store";
import { ambientAudio } from "@/lib/audio";

const CHAPTER_LABELS = [
  "Consciousness",
  "Forest",
  "Galaxy",
  "Temple",
  "Healing",
  "Library",
  "Village",
  "Café",
  "Enlightenment",
];

/**
 * The quiet chrome around the story: wordmark, sound, a hairline of
 * progress, constellation navigation and the current chapter's name.
 */
export default function Hud() {
  const chapter = useApp((s) => s.chapter);
  const audioOn = useApp((s) => s.audioOn);
  const setAudioOn = useApp((s) => s.setAudioOn);
  const entered = useApp((s) => s.entered);
  const progressBar = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(
    () =>
      useApp.subscribe(
        (s) => s.smooth,
        (p) => {
          if (progressBar.current) progressBar.current.style.transform = `scaleX(${p.toFixed(4)})`;
          if (hintRef.current) hintRef.current.style.opacity = String(Math.max(0, 1 - p * 30));
          if (p > 0.005) setScrolled(true);
        }
      ),
    []
  );

  const toggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    if (next && !ambientAudio.isRunning) ambientAudio.start();
    ambientAudio.setMuted(!next);
  };

  const jumpTo = (i: number) => {
    useApp.getState().scrollToProgress?.(chapterCenter(i));
  };

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-30 transition-opacity duration-1000 ${
        entered ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* progress hairline */}
      <div className="absolute top-0 left-0 right-0 h-px bg-white/10">
        <div
          ref={progressBar}
          className="h-full w-full origin-left bg-gradient-to-r from-amber-200/80 to-violet-300/80"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* wordmark */}
      <header className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 sm:px-10 py-6">
        <div className="font-display text-lg tracking-[0.18em] text-white/90 select-none">
          <span className="text-amber-200/90 mr-2">✦</span>ourdearfaith
        </div>
        <button
          onClick={toggleAudio}
          aria-pressed={audioOn}
          aria-label={audioOn ? "Mute ambient sound" : "Play ambient sound"}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/15 px-4 py-2 text-[10px] tracking-[0.3em] uppercase text-white/60 transition-all duration-500 hover:border-white/40 hover:text-white/90 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber-200"
        >
          <span className="flex items-end gap-[3px] h-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`w-[2px] rounded bg-current ${audioOn ? "animate-sound-bar" : "h-[3px]"}`}
                style={audioOn ? { animationDelay: `${i * 0.18}s` } : undefined}
              />
            ))}
          </span>
          {audioOn ? "Sound on" : "Sound off"}
        </button>
      </header>

      {/* constellation nav */}
      <nav
        aria-label="Chapters"
        className="absolute right-5 sm:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-auto"
      >
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            onClick={() => jumpTo(i)}
            aria-label={`Go to chapter ${i + 1}: ${CHAPTER_LABELS[i]}`}
            aria-current={chapter === i ? "step" : undefined}
            className="group relative flex items-center justify-center w-5 h-5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber-200 rounded-full"
          >
            <span
              className={`block rounded-full transition-all duration-700 ${
                chapter === i
                  ? "w-2 h-2 bg-amber-200 shadow-[0_0_12px_rgba(255,220,150,0.9)]"
                  : "w-1.5 h-1.5 bg-white/25 group-hover:bg-white/60"
              }`}
            />
            <span className="absolute right-7 whitespace-nowrap text-[10px] tracking-[0.25em] uppercase text-white/0 transition-all duration-500 group-hover:text-white/70 select-none">
              {CHAPTER_LABELS[i]}
            </span>
          </button>
        ))}
      </nav>

      {/* current chapter */}
      <footer className="absolute bottom-0 left-0 px-6 sm:px-10 py-6 flex items-baseline gap-4 select-none">
        <span className="font-display text-2xl text-white/80">
          {String(chapter + 1).padStart(2, "0")}
        </span>
        <span className="text-[10px] tracking-[0.35em] uppercase text-white/40">
          / {String(CHAPTERS.length).padStart(2, "0")} — {CHAPTER_LABELS[chapter]}
        </span>
      </footer>

      {/* scroll hint */}
      {!scrolled && (
        <div
          ref={hintRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-white/50"
        >
          <span className="text-[10px] tracking-[0.4em] uppercase">Scroll to begin</span>
          <span className="block w-px h-10 bg-gradient-to-b from-white/60 to-transparent animate-scroll-hint" />
        </div>
      )}
    </div>
  );
}
