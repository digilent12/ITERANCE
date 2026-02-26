import { useState, useEffect } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";
import { useAuth } from "../services/authContext";
import { supabase } from "../supabase-client";
import { useSwipeable } from "react-swipeable";
import { timeManager } from "../services/timeManager";
import bg1 from "../images/bg1.png";
import bg2 from "../images/bg2.png";
import bg3 from "../images/bg3.png";
import mist from "../images/mist.png";

export default function QuestPage() {
  const { profile, loading } = useAuth();

  // -- State --
  const [isMobile, setIsMobile] = useState(false);
  const [debugActive, setDebugState] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [viewCenter, setViewCenter] = useState(1);
  const [selectedStep, setSelectedStep] = useState(null);
  const [currentStatus, setCurrentStatus] = useState(false);

  // -- Derived State (Keeps logic simple and prevents sync bugs) --
  const totalDays = currentStep + 1;
  const availableDay = totalDays - 1;
  const visibleIds = [viewCenter - 1, viewCenter, viewCenter + 1];
  const visibleNodes = visibleIds
    .map((id) => (id <= 0 ? null : { id }))
    .filter(Boolean);

  // -- Initialization --
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (profile?.currentDay) {
      setCurrentStep(profile.currentDay);
      setViewCenter(profile.currentDay);
    }
  }, [profile]);

  // -- Handlers --
  const handleNextDay = () => {
    if (viewCenter < availableDay) setViewCenter((prev) => prev + 1);
  };

  const handlePrevDay = () => {
    if (viewCenter > 1) setViewCenter((prev) => prev - 1);
  };

  const handleResetDay = async () => {
    // 1. Move camera back FIRST (Keeps nodes visible during travel)
    const rollback = setInterval(() => {
      setViewCenter((prev) => {
        if (prev <= 1) {
          clearInterval(rollback);
          // 2. Reset logic state ONLY when camera reaches the start
          setCurrentStep(1);
          setSelectedStep(null);
          return 1;
        }
        return prev - 1;
      });
    }, 150); // Slightly faster for better UX

    // 3. Database updates (Parallel)
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ currentDay: 1 })
      .eq("id", profile?.id);

    const { error: taskError } = await supabase
      .from("tasks")
      .delete()
      .eq("user_id", profile?.id);

    if (profileError)
      console.error("Profile reset failed:", profileError.message);
    if (taskError) console.error("Task wipe failed:", taskError.message);
  };

  const handleCompleteDay = async () => {
    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("is_completed")
      .eq("user_id", profile?.id)
      .eq("day_id", profile?.currentDay); // Assuming you track which day the task belongs to

    if (error || !tasks || tasks.length === 0) {
      setCurrentStatus(false);
    } else if (tasks.every((task) => task.is_completed === true)) {
      setCurrentStatus(true);
    }

    if (currentStatus === true) {
      const nextDay = currentStep + 1;

      setCurrentStep(nextDay);
      setViewCenter(nextDay);

      const { error } = await supabase
        .from("profiles")
        .update({ currentDay: nextDay })
        .eq("id", profile?.id);

      if (error) {
        console.error("Update failed:", error.message);
        // Optional: Revert state if DB fails
        // setCurrentStep(currentStep);
      }
    } else {
      handleResetDay();
    }
  };

  useEffect(() => {
    const initializeQuest = async () => {
      if (!profile?.id) return;

      // 1. Check if it's a new day
      const isNewDay = await timeManager.isNewDay(profile.id);

      if (isNewDay) {
        console.log("reseting bro");
        handleCompleteDay();
      }
      timeManager.updateStoredDate(profile.id);
    };

    initializeQuest();
  }, [profile]);

  const handleDebugCompleteDay = async () => {
    const nextDay = currentStep + 1;

    // Optimistic UI Update
    setCurrentStep(nextDay);
    setViewCenter(nextDay);

    const { error } = await supabase
      .from("profiles")
      .update({ currentDay: nextDay })
      .eq("id", profile?.id);

    if (error) {
      console.error("Update failed:", error.message);
      // Optional: Revert state if DB fails
      // setCurrentStep(currentStep);
    }
  };

  const handlers = useSwipeable({
    onSwipedLeft: handleNextDay,
    onSwipedRight: handlePrevDay,
    preventScrollOnSwipe: true,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center bg-black justify-center text-white">
        Loading Quest...
      </div>
    );
  }

  return (
    <main
      {...handlers}
      className="fixed inset-0 w-full h-full flex flex-col overflow-hidden bg-gradient-to-b from-[#0a0a0c] via-[#1a120b] to-[#2d1b0a] items-center justify-center"
    >
      {/* 1. THE SUN: Now moves slightly with the viewCenter for depth */}
      <div
        className="fixed top-[-5%] w-[800px] h-[800px] pointer-events-none z-0 transition-transform duration-700 ease-out"
        style={{
          transform: `translateX(${-viewCenter * 5}px)`, // Very slow parallax
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,140,0,0.25)_0%,rgba(255,69,0,0.1)_50%,transparent_80%)] blur-[120px]" />
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(255,165,0,0.4)_0%,transparent_70%)] blur-[60px]" />
        <div className="absolute top-[40%] left-[40%] w-16 h-16 bg-white rounded-full blur-[4px] opacity-90 shadow-[0_0_60px_30px_rgba(255,255,255,0.3)]" />
        <div className="absolute top-[45%] -left-[100%] w-[300%] h-[1px] bg-gradient-to-r from-transparent via-orange-400/10 to-transparent blur-[1px]" />
      </div>

      {/* 2. PARALLAX LAYERS: Ordered for Depth */}
      <div className="mountains fixed inset-0 w-full h-full z-0 pointer-events-none">
        {/* BG 3 (Furthest Mountains) */}
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg3})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 15}px bottom`,
            filter: "brightness(0.6) sepia(0.4) saturate(1.2)",
          }}
        />

        {/* Deep Mist (Between BG3 and BG2) */}
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out opacity-30"
          style={{
            backgroundImage: `url(${mist})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 25}px bottom`,
            filter:
              "invert(48%) sepia(79%) saturate(1500%) hue-rotate(10deg) brightness(80%)",
          }}
        />

        {/* BG 2 (Middle Mountains) */}
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg2})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 45}px bottom`,
            filter:
              "drop-shadow(0px -8px 20px rgba(255, 140, 0, 0.15)) brightness(0.8)",
          }}
        />

        {/* Shallow Mist (Between BG2 and BG1) */}
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out opacity-20"
          style={{
            backgroundImage: `url(${mist})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 80}px bottom`, // Moves faster to feel closer
            filter: "brightness(1.2) contrast(1.1)",
          }}
        />

        {/* BG 1 (Closest Ridge) */}
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg1})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 120}px bottom`,
            filter: "brightness(0.7) contrast(1.2)",
          }}
        />

        {/* Atmospheric Varnish: Ties it all together */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-transparent to-transparent opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(255,140,0,0.05)_0%,transparent_50%)]" />
      </div>

      {/* 3. PROGRESS TRACK: The Path */}
      <div className="relative h-64 w-full rotate-[-12deg] z-10 mt-20">
        <div className="absolute top-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {visibleNodes.map((dot) => {
          const diff = dot.id - viewCenter;
          const gap = isMobile ? 60 : 35;
          const leftValue = 50 + diff * gap;

          return (
            <ProgressNode
              key={dot?.id}
              style={{
                left: `calc(${leftValue}% )`,
                transition: "left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)", // "Heavy" roll feel
              }}
              isCompleted={dot.id < currentStep}
              isActive={dot.id === currentStep}
              isSelected={dot.id === selectedStep}
              isLocked={dot.id > availableDay}
              onToggle={() => {
                if (dot.id <= availableDay) setSelectedStep(dot.id);
              }}
            />
          );
        })}
      </div>

      {/* 4. UI CONTROLS */}
      {/* Navigation Controls */}
      <div className="flex gap-4 p-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full z-20">
        <button
          className="px-6 py-2 text-white/50 font-bold disabled:opacity-20"
          onClick={handlePrevDay}
          disabled={viewCenter === 1}
        >
          Prev
        </button>
        <div className="w-px h-6 bg-white/10 self-center" />
        <button
          className="px-6 py-2 text-white/50 font-bold disabled:opacity-20"
          onClick={handleNextDay}
          disabled={viewCenter >= availableDay}
        >
          Next
        </button>
      </div>

      {/* 5. OVERLAYS */}

      {selectedStep && (
        <TaskMenu
          dayId={selectedStep}
          isCurrent={selectedStep === currentStep}
          onClose={() => setSelectedStep(null)}
        />
      )}
    </main>
  );
}
