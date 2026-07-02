import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { CHAPTER_COUNT } from "./chapters";

interface AppState {
  /** raw scroll progress 0..1 */
  progress: number;
  /** frame-damped progress, written by the canvas loop (single writer) */
  smooth: number;
  /** current chapter index derived from smooth progress */
  chapter: number;
  /** normalized pointer position (-1..1) */
  pointer: { x: number; y: number };
  /** first canvas frame has rendered */
  ready: boolean;
  /** loader has finished its exit animation */
  entered: boolean;
  audioOn: boolean;
  /** imperative scroll, registered by the smooth-scroll provider */
  scrollToProgress: ((p: number) => void) | null;

  setProgress: (p: number) => void;
  setSmooth: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  setReady: (v: boolean) => void;
  setEntered: (v: boolean) => void;
  setAudioOn: (v: boolean) => void;
  registerScrollTo: (fn: (p: number) => void) => void;
}

export const useApp = create<AppState>()(
  subscribeWithSelector((set) => ({
    progress: 0,
    smooth: 0,
    chapter: 0,
    pointer: { x: 0, y: 0 },
    ready: false,
    entered: false,
    audioOn: false,
    scrollToProgress: null,

    setProgress: (p) => set({ progress: p }),
    setSmooth: (p) =>
      set({
        smooth: p,
        chapter: Math.min(CHAPTER_COUNT - 1, Math.max(0, Math.floor(p * CHAPTER_COUNT))),
      }),
    setPointer: (x, y) => set({ pointer: { x, y } }),
    setReady: (v) => set({ ready: v }),
    setEntered: (v) => set({ entered: v }),
    setAudioOn: (v) => set({ audioOn: v }),
    registerScrollTo: (fn) => set({ scrollToProgress: fn }),
  }))
);
