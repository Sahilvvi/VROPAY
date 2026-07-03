# ✦ ourdearfaith — An Immersive Cinematic Journey

The bridge between **Modern Science** and **Ancient Wisdom**, told as a scroll-driven
cinematic experience. There are no pages — only worlds. The scroll bar is a dolly
track: one continuous WebGL universe, one flying camera, a cosmic prologue plus the
eight worlds of the PRD (sections A–H), and a guardian spirit of light who walks,
soars, meditates and finally transforms into pure light.

## The journey

| # | World | PRD Section |
|---|-------|-------------|
| 0 | Birth of Consciousness — golden nebula prologue | — |
| 1 | The Living Forest — glowing tree of communities | A · Community |
| 2 | The Galaxy of Souls — orbs, constellations, mentor stars | B · Networking |
| 3 | The Temple of Wisdom — columns, candles, expert holograms | C · In-House Panel |
| 4 | The Islands of Healing — waterfalls, crystals, petals | D · Wellness Engineering |
| 5 | The Infinite Library — orbiting books, pages, planets | E · Edtech |
| 6 | The Creative Village — lantern streets, artisan homes | F · eComm Marketplace |
| 7 | The Living Hub — glass café in golden-hour light | G · Community Café |
| 8 | Enlightenment — snow peaks, sunrise, transformation, CTA | H · Living Retreat |

## Stack

- **Next.js 15 · React 19 · TypeScript** (App Router, static prerender)
- **Three.js · React Three Fiber · @react-three/postprocessing** (bloom, vignette)
- **Lenis** inertial scrolling · **Zustand** transient state (zero-re-render frame loop)
- **Tailwind CSS 4** — per-world UI language driven by chapter tokens
- **Procedural WebAudio** soundscape — per-world root note, wind level and bell cadence
- **GA4 + PostHog** analytics (env-gated), **Vercel** deployment ready

## Signature systems

- **SkyDome** — gradient skies that flow between the palettes of all nine worlds;
  the journey is luminous, never black
- **PathOfLight** — a river of energy connecting every world, colored by each
  chapter it passes through
- **Guardian** — ~7000-particle spirit with per-world moods (walks the forest,
  soars the galaxy, meditates over the islands, ascends into light)
- **Aurora** curtains, **CursorGlow** (a light that follows the cursor + click
  ripples), scroll-driven scene culling, per-world narrative card shapes

## Architecture

```
src/
  lib/
    chapters.ts      story spine: copy, palettes, anchors, guardian moods, UI tokens, sound profiles
    path.ts          CatmullRom flight & gaze curves + scroll→param mapping
    store.ts         zustand store (progress, smooth, chapter, pointer, audio)
    audio.ts         procedural ambient soundscape engine
    textures.ts      generated glow sprite
  components/
    SmoothScroll.tsx     Lenis provider, writes normalized progress
    Analytics.tsx        env-gated GA4 / PostHog
    canvas/
      Experience.tsx     Canvas root, world registry, post-processing
      CameraRig.tsx      damped cinematic camera (single writer of `smooth`)
      Atmosphere.tsx     fog palette blending + global light
      SkyDome.tsx        travelling gradient sky
      PathOfLight.tsx    the energy river connecting all worlds
      Aurora.tsx         sky-wide aurora curtains
      CursorGlow.tsx     cursor light orb + click ripples
      Guardian.tsx       the guardian spirit (GPU shader, per-world moods)
      Starfield.tsx      twinkling star shell
      Fireflies.tsx      reusable motes/embers/lanterns/petals particle system
      SceneSection.tsx   scroll-driven culling wrapper per world
      scenes/            the nine worlds
    ui/
      Overlay.tsx        narrative layer with per-world card language
      Hud.tsx            wordmark, progress hairline, constellation nav, sound
      Loader.tsx         breathing-sigil threshold screen
      AudioController.tsx  binds note + sound profile to the active world
      ReducedMotionFallback.tsx  static accessible telling of the story
```

## Run

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build
```

## Deploy

Import into [Vercel](https://vercel.com) — `vercel.json` and framework detection
handle the rest. Optional env vars (see `.env.example`): `NEXT_PUBLIC_GA_ID`,
`NEXT_PUBLIC_POSTHOG_KEY`, plus reserved Supabase/Cloudinary keys.

> The final CTA (“Begin Your Journey”) is a placeholder link — wire it to the
> app’s signup / waitlist URL when ready.
