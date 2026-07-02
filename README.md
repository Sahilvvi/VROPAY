<<<<<<< HEAD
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
=======
# VROPAY



## Getting started

To make it easy for you to get started with GitLab, here's a list of recommended next steps.

Already a pro? Just edit this README.md and make it your own. Want to make it easy? [Use the template at the bottom](#editing-this-readme)!

## Add your files

* [Create](https://docs.gitlab.com/user/project/repository/web_editor/#create-a-file) or [upload](https://docs.gitlab.com/user/project/repository/web_editor/#upload-a-file) files
* [Add files using the command line](https://docs.gitlab.com/topics/git/add_files/#add-files-to-a-git-repository) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://gitlab.com/asa2922627/vropay.git
git branch -M main
git push -uf origin main
```

## Integrate with your tools

* [Set up project integrations](https://gitlab.com/asa2922627/vropay/-/settings/integrations)

## Collaborate with your team

* [Invite team members and collaborators](https://docs.gitlab.com/user/project/members/)
* [Create a new merge request](https://docs.gitlab.com/user/project/merge_requests/creating_merge_requests/)
* [Automatically close issues from merge requests](https://docs.gitlab.com/user/project/issues/managing_issues/#closing-issues-automatically)
* [Enable merge request approvals](https://docs.gitlab.com/user/project/merge_requests/approvals/)
* [Set auto-merge](https://docs.gitlab.com/user/project/merge_requests/auto_merge/)

## Test and Deploy

Use the built-in continuous integration in GitLab.

* [Get started with GitLab CI/CD](https://docs.gitlab.com/ci/quick_start/)
* [Analyze your code for known vulnerabilities with Static Application Security Testing (SAST)](https://docs.gitlab.com/user/application_security/sast/)
* [Deploy to Kubernetes, Amazon EC2, or Amazon ECS using Auto Deploy](https://docs.gitlab.com/topics/autodevops/requirements/)
* [Use pull-based deployments for improved Kubernetes management](https://docs.gitlab.com/user/clusters/agent/)
* [Set up protected environments](https://docs.gitlab.com/ci/environments/protected_environments/)

***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
>>>>>>> 0b73629443873f3253baeaafe826322a555ae0f2
#   V R O P A Y  
 # VROPAY
