// pages/home.tsx
import bgVideo from "../images/sysback.mp4";

export default function HomePage() {
  return (
    <main className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <video
        autoPlay
        loop
        muted
        playsInline
        className={`
          absolute top-0 left-0 w-full h-full object-cover z-0
          /* On mobile, shift the focus 80% to the right (adjust as needed) */
          object-[60%_center] 
          /* On desktop, keep it centered */
          md:object-center
        `}
      >
        <source src={bgVideo} type="video/mp4" />
      </video>

      {/* Text Content */}
      <div className="relative z-10 text-center px-4">
        <h1 className="font-cinzel text-6xl md:text-9xl text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
          ITERANCE
        </h1>
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 z-[5]"></div>
    </main>
  );
}
