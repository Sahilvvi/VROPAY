/**
 * The story spine of the experience.
 * Eight chapters — each one a world the camera travels through.
 * Content is sourced from the ourdearfaith Human Services PRD.
 */

export interface ChapterPalette {
  /** scene background color */
  bg: string;
  /** fog color */
  fog: string;
  /** dominant glow / accent color */
  accent: string;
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
}

export const CHAPTERS: Chapter[] = [
  {
    id: "consciousness",
    kicker: "Chapter I — Birth of Consciousness",
    title: "Before thought, there was awareness.",
    body: "In the silence between stars, something stirs. A single spark of consciousness — the same spark that looks through your eyes right now. ourdearfaith begins here: at the source.",
    palette: { bg: "#030312", fog: "#06061e", accent: "#ffd27a" },
    anchor: [0, -1.5, -16],
    camera: [0, 0.5, 9],
    note: 110.0, // A2
  },
  {
    id: "bridge",
    kicker: "Chapter II — The Bridge",
    title: "Modern Science meets Ancient Wisdom.",
    body: "Neuroscience, Psychology and Quantum Physics woven together with Philosophy, Spirituality, Astrology, Ayurveda, Yoga, the Bhagavad Gita and the teachings of Premanand Ji Guru Maharaj — a complete map for conscious living.",
    points: [
      "Quantum Physics & Mechanics",
      "Neuroscience & the Subconscious",
      "Vedic Wisdom & the Bhagavad Gita",
      "Ayurveda · Yoga · Astrology",
    ],
    palette: { bg: "#070318", fog: "#0b0526", accent: "#8f7bff" },
    anchor: [14, 2, -48],
    camera: [6, 2, -31],
    note: 98.0, // G2
  },
  {
    id: "community",
    kicker: "Chapter III — Community",
    title: "Souls that find each other.",
    body: "A living constellation of Creators, Users and Nimits — awakened individuals acting as pure channels for cosmic energy, spreading peace, harmony and prosperity. Choose your subjects, and your people find you.",
    points: [
      "Topic-based communities that form around you",
      "Real-time chat, voice and shared insight",
      "An open knowledge library for every path",
      "A dedicated AI guide for every subject",
    ],
    palette: { bg: "#020b16", fog: "#04121f", accent: "#5ee6d0" },
    anchor: [-14, 3, -88],
    camera: [-6, 3, -71],
    note: 123.47, // B2
  },
  {
    id: "healing",
    kicker: "Chapter IV — Wellness Engineering",
    title: "Recalibrate the experience of being you.",
    body: "Personalised programs delivered by a rigorously verified in-house panel — through the app, the café, or the retreat. Healing for wherever life finds you.",
    points: [
      "Relationships & Family — union and parenthood",
      "Heartbreak & Betrayal — recovery and trust",
      "Loss & Life Transition — support through change",
      "Life Balance & Growth — navigation for every stage",
    ],
    palette: { bg: "#03140f", fog: "#062019", accent: "#7dffb2" },
    anchor: [12, 9, -128],
    camera: [4, 8, -111],
    note: 130.81, // C3
  },
  {
    id: "learning",
    kicker: "Chapter V — Customized Learning Journeys",
    title: "Knowledge that orbits your becoming.",
    body: "Root Wisdom. Modern Science. Transformation. Three pillars of learning that turn ancient foundations and quantum reality into a life-journey upgrade.",
    points: [
      "Root Wisdom — Gita, Vedic wisdom, Ayurveda, Yoga",
      "Modern Science — Quantum Physics, Neuroscience",
      "Transformation — Psychology, Energy & Healing",
    ],
    palette: { bg: "#0a0616", fog: "#100a24", accent: "#ffb35e" },
    anchor: [-14, 5, -168],
    camera: [-6, 5, -151],
    note: 146.83, // D3
  },
  {
    id: "marketplace",
    kicker: "Chapter VI — Conscious Marketplace",
    title: "Work only on what you love.",
    body: "We are ending the traditional job system. A community marketplace where people sell what they do and love — god-gifted skills grown into real, lasting livelihoods, with full autonomy over time and earnings.",
    points: [
      "An open marketplace of soul-aligned products & services",
      "Verified mentors, kirtan & bhajan artists",
      "Multi-concept community cafés — Jodhpur to the world",
      "Tools, visibility and mentoring to help you grow",
    ],
    palette: { bg: "#160903", fog: "#1f0e05", accent: "#ffc46b" },
    anchor: [12, 1, -208],
    camera: [3.5, 6.5, -189],
    note: 164.81, // E3
  },
  {
    id: "retreat",
    kicker: "Chapter VII — Living Retreat",
    title: "Come home to stillness.",
    body: "Boutique sanctuaries in Rishikesh, Goa, Banaras, Udaipur, Coorg, Bali and beyond. Leisurely travel meets inner engineering — forest, river, temple, sunrise.",
    points: [
      "Healing & artistic spaces in living nature",
      "Inner-engineering programs and mindful stays",
      "For seekers, couples, solo travellers and teams",
    ],
    palette: { bg: "#150a14", fog: "#2b1420", accent: "#ff9e6b" },
    anchor: [0, 4, -248],
    camera: [0, 3.5, -231],
    note: 196.0, // G3
  },
  {
    id: "begin",
    kicker: "Chapter VIII — The Invitation",
    title: "Begin your journey.",
    body: "The guardian becomes light. The light becomes you. Learning, community, healing, livelihood and retreat — one complete map for conscious living, waiting for your first step.",
    palette: { bg: "#0b0714", fog: "#171029", accent: "#ffe9b0" },
    anchor: [0, 8, -290],
    camera: [0, 7, -273],
    note: 220.0, // A3
  },
];

export const CHAPTER_COUNT = CHAPTERS.length;

/** height of the scroll track, in viewport-heights per chapter */
export const VH_PER_CHAPTER = 220;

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
