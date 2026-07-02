# ✦ ourdearfaith — An Immersive Cinematic Journey

The bridge between **Modern Science** and **Ancient Wisdom**, told as a scroll-driven
cinematic experience. There are no pages — only worlds. The scroll bar is a dolly
track: one continuous WebGL universe, one flying camera, eight chapters, and a
guardian spirit of light who guides the traveller from the birth of consciousness
to the invitation to begin.

## The story

| # | Chapter | World |
|---|---------|-------|
| I | Birth of Consciousness | A turning golden nebula around the first spark |
| II | The Bridge | Neural constellation woven with sacred geometry & the flower of life |
| III | Community | A breathing network of souls — Creators, Users, Nimits |
| IV | Wellness Engineering | Floating healing islands, waterfalls, god-light |
| V | Learning Journeys | Books orbiting a sun of knowledge, knowledge planets |
| VI | Conscious Marketplace | A creative village at dusk, lanterns rising |
| VII | Living Retreat | Forest, river of dawn-light, temple, sunrise |
| VIII | The Invitation | The guardian becomes pure light — *Begin Your Journey* |

## Stack

- **Next.js 15 · React 19 · TypeScript** (App Router, static prerender)
- **Three.js · React Three Fiber · @react-three/postprocessing** (bloom, vignette)
- **Lenis** inertial scrolling · **Zustand** transient state (zero-re-render frame loop)
- **Tailwind CSS 4** for the narrative overlay & HUD
- **Procedural WebAudio** soundscape — no audio files: harmonic drone that glides
  to a new root note per chapter, filtered wind, temple bells
- **GA4 + PostHog** analytics (env-gated), **Vercel** deployment ready

## Architecture

```
src/
  lib/
    chapters.ts      story spine: copy, palettes, camera anchors, musical notes
    path.ts          CatmullRom flight & gaze curves + scroll→param mapping
    store.ts         zustand store (progress, smooth, chapter, pointer, audio)
    audio.ts         procedural ambient soundscape engine
    textures.ts      generated glow sprite
  components/
    SmoothScroll.tsx     Lenis provider, writes normalized progress
    Analytics.tsx        env-gated GA4 / PostHog
    canvas/
      Experience.tsx     Canvas root, scenes, post-processing
      CameraRig.tsx      damped cinematic camera (single writer of `smooth`)
      Atmosphere.tsx     continuous background/fog palette blending
      Guardian.tsx       ~7000-particle guardian spirit (GPU shader)
      Starfield.tsx      twinkling star shell (1 draw call)
      Fireflies.tsx      reusable motes/embers/lanterns particle system
      SceneSection.tsx   scroll-driven culling wrapper per chapter
      scenes/            the eight worlds
    ui/
      Overlay.tsx        narrative text layer (direct-style writes, no re-renders)
      Hud.tsx            wordmark, progress hairline, constellation nav, sound
      Loader.tsx         breathing-sigil threshold screen
      AudioController.tsx  binds drone root note to the active chapter
      ReducedMotionFallback.tsx  static accessible telling of the story
```

## Performance

- Whole 3D engine lazy-loads (`dynamic`, `ssr: false`) — **First Load JS ≈ 116 kB**
- GPU particles & instanced meshes everywhere; scenes culled by scroll distance
- `dpr` clamped to 1–1.6, antialias off (bloom covers it), additive blending,
  no per-frame React state — the frame loop reads the store transiently
- Measured ~76 FPS in dev on a mid-range machine

## Accessibility

- `prefers-reduced-motion` → fully static, semantic fallback page
- Keyboard-focusable chapter navigation with `aria-current`, labelled controls
- Semantic sections, WCAG-conscious contrast for narrative text

## Run

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build
```

## Deploy

Push to a Git remote and import into [Vercel](https://vercel.com) — `vercel.json`
and framework detection handle the rest. Optional env vars (see `.env.example`):
`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_POSTHOG_KEY`, plus reserved Supabase/Cloudinary
keys for the platform backend.

> The final CTA (“Begin Your Journey”) is a placeholder link — wire it to the
> app’s signup / waitlist URL when ready.
