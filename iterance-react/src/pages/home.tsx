import bgVideo from "../images/sysback.mp4";

export default function HomePage() {
  return (
    <main className="relative w-full h-screen overflow-y-auto hide-scrollbar">
      {/* 1. FIXED BACKGROUND LAYER */}
      <div className="fixed inset-5 w-full h-full z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover  md:object-center"
        >
          <source src={bgVideo} type="video/mp4" />
        </video>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-50" />

      {/* Layer 3: The Vignette (Darken the corners) */}
      <div className="absolute inset-0 shadow-[inset_0_0_200px_rgba(0,0,0,1)]" />

      {/* 2. SCROLLABLE CONTENT LAYER */}
      <div className="relative z-10 w-full">
        {/* Section 1: Hero (Full Screen) */}
        <section className="w-full h-screen flex flex-col items-center justify-center text-center px-4">
          <div className="space-y-2">
            <h1 className="font-cinzel text-7xl md:text-[12rem] text-white leading-none tracking-tighter opacity-90">
              ITERANCE
            </h1>
            <p className="text-orange-200/50 text-xs md:text-sm tracking-[0.6em] uppercase font-light">
              Progress over Perfection
            </p>
          </div>

          {/* Minimalist Scroll Hint */}
          <div className="absolute top-150 flex flex-col items-center gap-4">
            <div className="w-[1px] h-12 bg-gradient-to-b from-white/0 via-white/50 to-white/0" />
            <span className="text-[8px] uppercase tracking-[0.4em] text-white/40">
              Scroll
            </span>
          </div>
        </section>

        {/* Section 2: The Content (This creates the scroll) */}
        <section className="w-full min-h-screen bg-zinc-900/50 backdrop-blur-lg border-t border-white/10 p-8 md:p-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-white text-4xl md:text-6xl font-bold mb-8">
              The Path Ahead
            </h2>
            <p className="text-white/60 text-lg leading-relaxed mb-12">
              Iterance is built on the philosophy that growth is a life long
              journey. By breaking your goals into daily struggles, you build
              the discipline required to push the boulder.
            </p>

            {/* Just a big box to prove it scrolls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-white/5 rounded-3xl border border-white/5 p-6 hover:bg-white/10 transition-all"
                ></div>
              ))}
            </div>
          </div>
        </section>
        <footer className="bg-gray-800 p-4 ">
          <div className="container mx-auto flex flex-grid">
            <p>&copy; {new Date().getFullYear()}</p>
            <div className="flex flex-col mx-4 p-2">
              <h3>Contact Us</h3>
              <button className="text-white/30 rounded-md  hover:bg-white/10 transition-all">
                Support
              </button>
              <button className="text-white/30 rounded-md hover:bg-white/10 transition-all">
                Twitter
              </button>
              <button className="text-white/30 rounded-md hover:bg-white/10 transition-all">
                Instagram
              </button>
            </div>
            <div className="flex flex-col mx-4 p-2">
              <h3>Contact Us</h3>
              <button className="text-white/30 rounded-md  hover:bg-white/10 transition-all">
                Support
              </button>
              <button className="text-white/30 rounded-md hover:bg-white/10 transition-all">
                Twitter
              </button>
              <button className="text-white/30 rounded-md hover:bg-white/10 transition-all">
                Instagram
              </button>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
