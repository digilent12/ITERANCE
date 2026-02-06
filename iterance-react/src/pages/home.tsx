// pages/home.tsx
import bgVideo from "../images/sysback.mp4";

export default function HomePage() {
  return (
    <main className="w-full min-h-screen flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src={bgVideo} type="video/mp4" />
      </video>
      <div className="relative z-10 text-center">
        <h1 className="font-cinzel text-9xl text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
          ITERANCE
        </h1>
      </div>

      <div className="absolute inset-0 bg-black/50 z-[5]"></div>
    </main>
  );
}
