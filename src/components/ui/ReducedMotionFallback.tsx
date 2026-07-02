import { CHAPTERS } from "@/lib/chapters";

/**
 * A calm, fully static telling of the same story for visitors who
 * prefer reduced motion — same words, no journey required.
 */
export default function ReducedMotionFallback() {
  return (
    <main className="min-h-screen bg-[#161042] text-white/90 px-6 sm:px-12 py-20">
      <div className="max-w-2xl mx-auto">
        <header className="mb-20 text-center">
          <p className="text-amber-200/80 text-xs tracking-[0.4em] uppercase mb-6">
            ✦ ourdearfaith
          </p>
          <h1 className="font-display text-5xl sm:text-6xl font-light leading-tight">
            A complete map for conscious living.
          </h1>
          <p className="mt-6 text-white/60 leading-relaxed">
            The bridge for Modern Science and Ancient Wisdom — integrating neuroscience,
            psychology and quantum physics with philosophy, spirituality, Ayurveda, Yoga
            and the Bhagavad Gita.
          </p>
        </header>

        <div className="space-y-16">
          {CHAPTERS.map((c) => (
            <section key={c.id} aria-label={c.kicker}>
              <p className="text-xs tracking-[0.3em] uppercase mb-3" style={{ color: c.palette.accent }}>
                {c.kicker}
              </p>
              <h2 className="font-display text-3xl font-light mb-4">{c.title}</h2>
              <p className="text-white/60 leading-relaxed">{c.body}</p>
              {c.points && (
                <ul className="mt-4 space-y-2">
                  {c.points.map((pt) => (
                    <li key={pt} className="text-sm text-white/50">
                      <span className="mr-2" style={{ color: c.palette.accent }}>✦</span>
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <footer className="mt-24 text-center">
          <a
            href="#begin"
            className="inline-block rounded-full border border-amber-200/40 px-9 py-4 text-sm tracking-[0.25em] uppercase text-amber-100 hover:bg-amber-100/10 transition-colors"
          >
            Begin Your Journey
          </a>
        </footer>
      </div>
    </main>
  );
}
