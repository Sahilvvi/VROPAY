/**
 * The story spine of the experience.
 * A cosmic prologue plus the eight worlds of the ourdearfaith PRD —
 * sections A through H, each a fully-themed world the camera travels
 * through. One journey, one guardian, one universe.
 */

export interface ChapterPalette {
  /** deep base color (loader, page shell) */
  bg: string;
  /** fog color */
  fog: string;
  /** dominant glow / accent color */
  accent: string;
  /** gradient sky: zenith, horizon and nadir colors */
  sky: { top: string; mid: string; bottom: string };
}

export interface GuardianMood {
  /** flight height above the story path */
  altitude: number;
  /** lateral drift amplitude */
  sway: number;
  /** wing-beat speed multiplier (0.4 = meditative stillness) */
  flapSpeed: number;
  /** wing-beat amplitude multiplier */
  flapAmp: number;
}

export interface ChapterUI {
  /** Tailwind classes shaping the narrative card for this world */
  card: string;
  /** extra classes for the title treatment */
  title: string;
}

export interface Chapter {
  id: string;
  kicker: string;
  title: string;
  body: string;
  points?: string[];
  palette: ChapterPalette;
  /** world-space center of the chapter's scene (camera look target) */
  anchor: [number, number, number];
  /** camera viewpoint for this chapter */
  camera: [number, number, number];
  /** musical root note (Hz) for the ambient drone */
  note: number;
  /** soundscape personality: wind level and bell cadence (seconds) */
  sound: { wind: number; bellMin: number; bellMax: number };
  guardian: GuardianMood;
  ui: ChapterUI;
}

export const CHAPTERS: Chapter[] = [
  {
    // ——— Prologue — the birth of consciousness ———
    id: "consciousness",
    kicker: "Prologue — Birth of Consciousness",
    title: "Before thought, there was awareness.",
    body: "In the silence between stars, something stirs — the same spark that looks through your eyes right now. ourdearfaith is its bridge: Modern Science and Ancient Wisdom woven into one complete map for conscious living.",
    points: [
      "Neuroscience · Psychology · Quantum Physics",
      "Gita · Vedic Wisdom · Ayurveda · Yoga · Astrology",
    ],
    palette: {
      bg: "#120e33",
      fog: "#5d47b8",
      accent: "#ffd27a",
      sky: { top: "#342879", mid: "#7059d1", bottom: "#1d1650" },
    },
    anchor: [0, -1.5, -16],
    camera: [0, 0.5, 9],
    note: 110.0, // A2
    sound: { wind: 0.04, bellMin: 12, bellMax: 22 },
    guardian: { altitude: 2.6, sway: 1.3, flapSpeed: 1.0, flapAmp: 1.0 },
    ui: {
      card: "rounded-[48px]",
      title: "",
    },
  },
  {
    // ——— A · Community — Living Forest of Consciousness ———
    id: "community",
    kicker: "A — Community · The Living Forest",
    title: "One tree. Every branch a community.",
    body: "Choose your subjects and the forest grows around you. Each branch of the great tree is a living community — Creators, Users and Nimits gathered as leaves of one consciousness, its light pulsing between them like a heartbeat.",
    points: [
      "Topic-based joining — your people find you",
      "Real-time chat, images and voice notes",
      "An open knowledge library on every branch",
      "A dedicated AI guide for every subject",
    ],
    palette: {
      bg: "#0d3a2a",
      fog: "#3aa06a",
      accent: "#ffe08a",
      sky: { top: "#14543c", mid: "#4fbd7e", bottom: "#0d3a2a" },
    },
    anchor: [14, 2.5, -54],
    camera: [1.5, 5, -30],
    note: 98.0, // G2
    sound: { wind: 0.09, bellMin: 14, bellMax: 26 },
    guardian: { altitude: 1.2, sway: 0.7, flapSpeed: 0.8, flapAmp: 0.7 }, // walks low among the roots
    ui: {
      card: "rounded-[64px] border border-emerald-100/20 backdrop-blur-[2px]",
      title: "",
    },
  },
  {
    // ——— B · Networking — Galaxy of Souls ———
    id: "networking",
    kicker: "B — Networking · The Galaxy of Souls",
    title: "Souls that find each other.",
    body: "A hybrid conscious networking cosmos. Every person is a glowing orb; relationships become constellations; mentors burn as giant stars. One profile carries your social presence, your craft, your spirit — and your search for a destined partner.",
    points: [
      "Social + professional presence in one soul-profile",
      "Conscious matchmaking & compatibility of values",
      "Private journaling, slam-book Q&A, life reflections",
      "Nimits — core leaders, the brightest stars",
    ],
    palette: {
      bg: "#12123e",
      fog: "#4a46b8",
      accent: "#8fd8ff",
      sky: { top: "#1b1b5e", mid: "#5a55d8", bottom: "#12123e" },
    },
    anchor: [-14, 5, -94],
    camera: [-4.5, 5, -75],
    note: 123.47, // B2
    sound: { wind: 0.03, bellMin: 16, bellMax: 30 },
    guardian: { altitude: 3.4, sway: 2.2, flapSpeed: 1.6, flapAmp: 1.3 }, // soars through space
    ui: {
      card: "rounded-2xl border border-sky-200/25 backdrop-blur-md",
      title: "tracking-tight",
    },
  },
  {
    // ——— C · Verified Experts — Temple of Wisdom ———
    id: "experts",
    kicker: "C — In-House Panel · The Temple of Wisdom",
    title: "Wisdom, rigorously verified.",
    body: "An ancient floating temple where every guide has passed through fire: application, written and verbal tests, portfolio review, due-diligence — approval by the ourdearfaith Board. Mentors, healers and kirtan artists appear as living holograms of light.",
    points: [
      "Verified mentor panel for consulting & healing",
      "Sessions in the app, the café, or the retreat",
      "Kirtan & bhajan artists for devotional events",
      "Discover, book and organize with full trust",
    ],
    palette: {
      bg: "#6a4a28",
      fog: "#dfb27a",
      accent: "#ffedc4",
      sky: { top: "#b8874a", mid: "#eec894", bottom: "#7a5530" },
    },
    anchor: [13, 7, -134],
    camera: [3.5, 6, -115],
    note: 130.81, // C3
    sound: { wind: 0.04, bellMin: 6, bellMax: 12 }, // temple bells ring often
    guardian: { altitude: 2.2, sway: 0.6, flapSpeed: 0.9, flapAmp: 0.8 }, // climbs the stairs with reverence
    ui: {
      card: "rounded-none border-y border-amber-200/40",
      title: "tracking-wide",
    },
  },
  {
    // ——— D · Wellness Engineering — Island of Healing ———
    id: "wellness",
    kicker: "D — Wellness Engineering · The Islands of Healing",
    title: "Recalibrate the experience of being you.",
    body: "Floating islands, each a sanctuary for a different season of life — delivered as personalised programs by the verified panel, through the app or in living air. The guardian folds its wings here, and meditates with you.",
    points: [
      "Relationships & Family — union and parenthood",
      "Heartbreak & Betrayal — recovery and trust",
      "Loss & Life Transition — support through change",
      "Life Balance & Growth — for every stage",
    ],
    palette: {
      bg: "#0a4034",
      fog: "#3aa87e",
      accent: "#b4ffd2",
      sky: { top: "#0e5c46", mid: "#46bd8e", bottom: "#0a4034" },
    },
    anchor: [-13, 9, -174],
    camera: [-3.5, 8.5, -155],
    note: 146.83, // D3
    sound: { wind: 0.06, bellMin: 18, bellMax: 32 },
    guardian: { altitude: 1.6, sway: 0.15, flapSpeed: 0.4, flapAmp: 0.35 }, // meditates, wings almost still
    ui: {
      card: "rounded-[80px]",
      title: "",
    },
  },
  {
    // ——— E · Edtech — Infinite Library of Knowledge ———
    id: "learning",
    kicker: "E — Edtech · The Infinite Library",
    title: "Knowledge that orbits your becoming.",
    body: "Libraries merging into galaxies. Every subject is its own floating planet — the Bhagavad Gita, Quantum Physics, Neuroscience, Ayurveda, Psychology, Astrology — books opening by themselves, knowledge flowing like golden ink into space.",
    points: [
      "Root Wisdom — Gita, Premanand Ji's teachings, Vedic wisdom",
      "Modern Science — Quantum Physics, Neuroscience",
      "Transformation — Psychology, Energy & Healing",
    ],
    palette: {
      bg: "#2a1c5e",
      fog: "#a06a3a",
      accent: "#ffc46b",
      sky: { top: "#3a2a7e", mid: "#d08a3e", bottom: "#2a1c5e" },
    },
    anchor: [12, 4, -214],
    camera: [3.5, 4, -195],
    note: 164.81, // E3
    sound: { wind: 0.03, bellMin: 15, bellMax: 28 },
    guardian: { altitude: 2.4, sway: 1.0, flapSpeed: 1.1, flapAmp: 1.0 }, // glides between the shelves
    ui: {
      card: "rounded-lg border-l-2 border-amber-300/50",
      title: "",
    },
  },
  {
    // ——— F · eComm — The Creative Village ———
    id: "marketplace",
    kicker: "F — Marketplace · The Creative Village",
    title: "Work only on what you love.",
    body: "We are ending the traditional job system. A handcrafted village where members, users and Nimits sell what they love to make — god-gifted skills grown into real, lasting livelihoods with full autonomy over time, availability and earnings.",
    points: [
      "An open marketplace of soul-aligned products & services",
      "Conscious shopping — buy in alignment",
      "Tools, visibility, mentoring & demand generation",
    ],
    palette: {
      bg: "#401c46",
      fog: "#c96448",
      accent: "#ffd08a",
      sky: { top: "#6e2f5a", mid: "#e8784e", bottom: "#401c46" },
    },
    anchor: [-12, 1, -254],
    camera: [-3, 6, -235],
    note: 174.61, // F3
    sound: { wind: 0.06, bellMin: 10, bellMax: 20 },
    guardian: { altitude: 1.3, sway: 0.8, flapSpeed: 0.85, flapAmp: 0.7 }, // strolls the lantern streets
    ui: {
      card: "rounded-[36px] border border-orange-200/25",
      title: "",
    },
  },
  {
    // ——— G · Community Café — Living Creative Hub ———
    id: "cafe",
    kicker: "G — Community Café · The Living Hub",
    title: "Not a conventional café.",
    body: "A luxury creative hub in golden-hour light: specialty coffee and an in-house bakery, an art studio, a quiet library, co-working desks, a creator & podcast space, boutique wellness and a sober community stay. Jodhpur, Jaipur, Jaisalmer, Udaipur — then urban India and the world.",
    points: [
      "Specialty coffee bar · bakery · fresh flowers",
      "Art studio, library, games zone",
      "Co-working & fully-equipped creator space",
      "Intoxicant-free community stay",
    ],
    palette: {
      bg: "#5e3a34",
      fog: "#d99868",
      accent: "#ffe0b0",
      sky: { top: "#9a5a40", mid: "#f0a868", bottom: "#5e3a34" },
    },
    anchor: [12, 2, -294],
    camera: [3.5, 3, -275],
    note: 185.0, // F#3
    sound: { wind: 0.05, bellMin: 12, bellMax: 24 },
    guardian: { altitude: 1.5, sway: 0.6, flapSpeed: 0.9, flapAmp: 0.75 }, // wanders room to room
    ui: {
      card: "rounded-[28px] border border-amber-100/25 backdrop-blur-lg",
      title: "",
    },
  },
  {
    // ——— H · Living Retreat — Journey to Enlightenment ———
    id: "retreat",
    kicker: "H — Living Retreat · Enlightenment",
    title: "Begin your journey.",
    body: "Mountains at sunrise. A river of dawn-light, a temple above the mist — Rishikesh, Goa, Banaras, Udaipur, Coorg, Bali and beyond. The guardian climbs, meditates, and becomes pure light. What remains is the invitation.",
    points: [
      "Leisurely travel & inner-engineering programs",
      "For seekers, couples, solo travellers and teams",
      "Healing & artistic spaces in living nature",
    ],
    palette: {
      bg: "#2e4f92",
      fog: "#e8a880",
      accent: "#fff3d2",
      sky: { top: "#4a74c0", mid: "#ffb070", bottom: "#2e4f92" },
    },
    anchor: [0, 6, -336],
    camera: [0, 5.5, -316],
    note: 220.0, // A3
    sound: { wind: 0.07, bellMin: 8, bellMax: 16 },
    guardian: { altitude: 2.0, sway: 0.3, flapSpeed: 0.6, flapAmp: 0.5 }, // the final climb, then light
    ui: {
      card: "",
      title: "tracking-wide",
    },
  },
];

export const CHAPTER_COUNT = CHAPTERS.length;

/** height of the scroll track, in viewport-heights per chapter */
export const VH_PER_CHAPTER = 210;

/** progress (0..1) at the center of chapter i */
export const chapterCenter = (i: number) => (i + 0.5) / CHAPTER_COUNT;

/** local progress of chapter i: 0 at start of chapter, 1 at end (clamped) */
export function chapterLocal(progress: number, i: number) {
  const t = progress * CHAPTER_COUNT - i;
  return Math.min(1, Math.max(0, t));
}

/** 0..1 proximity to the middle of chapter i (1 = dead center) */
export function chapterProximity(progress: number, i: number, spread = 0.75) {
  const d = Math.abs(progress - chapterCenter(i)) * CHAPTER_COUNT;
  return Math.min(1, Math.max(0, 1 - d / spread));
}
