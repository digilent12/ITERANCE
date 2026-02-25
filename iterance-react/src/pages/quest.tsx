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
      className="w-full min-h-screen flex flex-col overflow-hidden bg-black items-center justify-center relative"
    >
      {/* Parallax Background */}
      <div className="mountains fixed inset-0 w-full h-full z-0 pointer-events-none">
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg3})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 10}px bottom`,
          }}
        />
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg2})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 30}px bottom`,
          }}
        />
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg1})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 150}px bottom`, // Reduced speed slightly for smoothness
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black" />
        <div className="absolute inset-0 z-[5] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_70%,#000_90%)]" />
      </div>

      {/* Progress Track */}
      <div className="relative h-64 w-full rotate-[-15deg] z-10">
        <div className="absolute top-1/2 w-full h-[2px] bg-white/20" />

        {visibleNodes.map((dot) => {
          const diff = dot.id - viewCenter;
          const gap = isMobile ? 60 : 30;
          const leftValue = 50 + diff * gap;

          return (
            <ProgressNode
              key={dot?.id}
              style={{
                left: `calc(${leftValue}% )`,
                transition: "left 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              isCompleted={dot.id < currentStep}
              isActive={dot.id === currentStep}
              isSelected={dot.id === selectedStep}
              isLocked={dot.id > availableDay}
              onToggle={() => {
                if (dot.id <= availableDay) {
                  setSelectedStep(dot.id);
                }
              }}
            />
          );
        })}
      </div>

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

      {/* Debug Menu */}
      <button
        onClick={() => setDebugState(!debugActive)}
        className="text-white/30 hover:text-orange-500/50 z-20 absolute bottom-10"
      >
        | System Log Debug |
      </button>

      {debugActive && (
        <div className="z-50 text-white mt-8 text-center bg-black/80 p-4 rounded-lg">
          <p>Current Step: Day {currentStep}</p>
          <div className="flex gap-2 justify-center mt-2">
            <button
              onClick={handleDebugCompleteDay}
              className="bg-green-600 px-3 py-1 rounded"
            >
              Complete Day
            </button>
            <button
              onClick={handleResetDay}
              className="bg-red-600 px-3 py-1 rounded"
            >
              DebugReset
            </button>
          </div>
        </div>
      )}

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
