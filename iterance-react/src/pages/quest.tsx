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
  const [currentStep, setCurrentStep] = useState(1);
  const [currentCompletedLive, setCompletedLive] = useState(false);
  const [viewCenter, setViewCenter] = useState(1);
  const [selectedStep, setSelectedStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // -- Derived State --
  const totalDays = currentStep + 1;
  const availableDay = totalDays - 1;
  const visibleIds = [viewCenter - 1, viewCenter, viewCenter + 1];
  const visibleNodes = visibleIds
    .map((id) => (id <= 0 ? null : { id }))
    .filter(Boolean);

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

  const handleNextDay = () => {
    if (viewCenter < availableDay) setViewCenter((prev) => prev + 1);
  };

  const handlePrevDay = () => {
    if (viewCenter > 1) setViewCenter((prev) => prev - 1);
  };

  const handleResetDay = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    const rollback = setInterval(() => {
      setViewCenter((prev) => {
        if (prev <= 1) {
          clearInterval(rollback);
          setCurrentStep(1);
          setSelectedStep(0);
          return 1;
        }
        return prev - 1;
      });
    }, 150);

    try {
      await Promise.all([
        supabase
          .from("profiles")
          .update({ currentDay: 1, goals_locked: false, previous_done: false })
          .eq("id", profile?.id),
        supabase.from("tasks").delete().eq("user_id", profile?.id),
      ]);
    } catch (err) {
      console.error("Reset failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // 1. LIVE UPDATE (Finished today, but can't start tomorrow yet)
  const handleLiveComplete = async () => {
    if (isProcessing || !profile?.id) return;
    setIsProcessing(true);
    setCompletedLive(true);
    console.log("SetCompletedLive");

    try {
      const nextDay = currentStep + 1;

      // Update DB: Move to next day but KEEP IT LOCKED
      const { error } = await supabase
        .from("profiles")
        .update({
          currentDay: nextDay,
          goals_locked: true, // <--- Keep it locked!
          day_completed: true, // This marks that today is "Done"
          previous_done: true,
        })
        .eq("id", profile.id);

      if (!error) {
        setCurrentStep(nextDay);
        setViewCenter(nextDay);
        setSelectedStep(nextDay);
      }
    } catch (err) {
      console.error("Live update failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. DAILY UNLOCK (The "New Day" wake-up call)
  const handleCompleteDay = async () => {
    if (isProcessing || !profile?.id) return;
    setIsProcessing(true);
    console.log("HANDLING DAY COMPLETE");
    console.log(currentCompletedLive);
    try {
      if (currentCompletedLive) {
        console.log("live");
        const { data: tasks } = await supabase
          .from("tasks")
          .select("is_completed")

          .eq("user_id", profile.id)
          .eq("day_id", profile.currentDay - 1);

        const isDayComplete =
          tasks && tasks.length > 0 && tasks.every((t) => t.is_completed);
        console.log("isDayComplete: " + isDayComplete);

        if (isDayComplete) {
          // It's a new calendar day AND they finished yesterday's work.
          // NOW we officially unlock the goals for the new day.
          const { error: updateError } = await supabase
            .from("profiles")
            .update({
              goals_locked: false, // <--- FINALLY UNLOCK
              day_completed: false,
              previous_done: false, // Reset the completion flag
            })
            .eq("id", profile.id);
          console.log("previous false");

          if (!updateError) {
            // No need to increment nextDay here because LiveComplete already did it,
            // we are just "opening the gates" for the day they are already on.
          }
        }

        if (!currentCompletedLive) {
          console.log("ofline");

          const { data: tasks } = await supabase
            .from("tasks")
            .select("is_completed")
            .eq("user_id", profile.id)
            .eq("day_id", profile.currentDay);

          const isDayComplete =
            tasks && tasks.length > 0 && tasks.every((t) => t.is_completed);

          if (isDayComplete) {
            // It's a new calendar day AND they finished yesterday's work.
            // NOW we officially unlock the goals for the new day.
            const { error: updateError } = await supabase
              .from("profiles")
              .update({
                goals_locked: false, // <--- FINALLY UNLOCK
                day_completed: false, // Reset the completion flag
                previous_done: false,
              })
              .eq("id", profile.id);

            if (!updateError) {
              // No need to increment nextDay here because LiveComplete already did it,
              // we are just "opening the gates" for the day they are already on.
            }
            console.log("previous false");
          }
          // Check tasks for the CURRENTLY saved day
        } else {
          // They didn't finish yesterday? Reset to Day 1.
          await handleResetDay();
        }
      }
    } catch (err) {
      console.error("Completion check failed:", err);
    } finally {
      setIsProcessing(false);
      setCompletedLive(false);
    }
  };

  useEffect(() => {
    const initializeQuest = async () => {
      if (!profile?.id) return;
      const isNewDay = await timeManager.isNewDay(profile.id);
      if (isNewDay) {
        await handleCompleteDay();
        await timeManager.updateStoredDate(profile.id);
      }
    };
    initializeQuest();
  }, [profile?.id]);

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
      <div
        className="fixed top-[-5%] w-[800px] h-[800px] pointer-events-none z-0 transition-transform duration-700 ease-out"
        style={{ transform: `translateX(${-viewCenter * 5}px)` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,140,0,0.25)_0%,rgba(255,69,0,0.1)_50%,transparent_80%)] blur-[120px]" />
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(255,165,0,0.4)_0%,transparent_70%)] blur-[60px]" />
        <div className="absolute top-[40%] left-[40%] w-16 h-16 bg-white rounded-full blur-[4px] opacity-90 shadow-[0_0_60px_30px_rgba(255,255,255,0.3)]" />
        <div className="absolute top-[45%] -left-[100%] w-[300%] h-[1px] bg-gradient-to-r from-transparent via-orange-400/10 to-transparent blur-[1px]" />
      </div>

      <div className="mountains fixed inset-0 w-full h-full z-0 pointer-events-none ">
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${bg3})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 15}px bottom`,
            filter: "brightness(0.6) sepia(0.4) saturate(1.2)",
          }}
        />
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
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out opacity-20"
          style={{
            backgroundImage: `url(${mist})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 80}px bottom`,
            filter: "brightness(1.2) contrast(1.1)",
          }}
        />
        <div
          className="absolute inset-0 w-full h-full bg-repeat-x transition-all duration-700 ease-out "
          style={{
            backgroundImage: `url(${bg1})`,
            backgroundSize: "contain",
            backgroundPosition: `${-viewCenter * 120}px bottom`,
            filter: "brightness(0.7) contrast(1.2)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-transparent to-transparent opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(255,140,0,0.05)_0%,transparent_50%)] backdrop-blur-sm" />
      </div>

      <div className="relative h-64 w-full rotate-[-12deg] z-10 mt-20 ">
        <div className="absolute top-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        {visibleNodes
          .filter((dot): dot is { id: number } => dot !== null)
          .map((dot) => {
            const diff = dot.id - viewCenter;
            const gap = isMobile ? 60 : 35;
            const leftValue = 50 + diff * gap;

            // LOGIC DEFINITIONS:
            // 1. Is this day actually finished?
            const isFinished = dot.id < currentStep;

            // 2. Is this the node the user is currently "on"?
            const isCurrentNode = dot.id === currentStep;

            // 3. Was the node before this one completed?
            // This allows the "Tomorrow" node to appear even if currentDay hasn't advanced yet.
            const wasPreviousDone = dot.id === 1 || dot.id <= currentStep;

            // 4. availableDay logic: usually currentStep,
            // but you might want to show dot.id if previous was completed.

            return (
              <ProgressNode
                key={dot.id}
                style={{
                  left: `calc(${leftValue}% )`,
                  transition: "left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
                isCompleted={isFinished}
                isActive={isCurrentNode}
                isSelected={dot.id === selectedStep}
                // It's "Locked" if it's the future node (Tomorrow)
                isLocked={dot.id > currentStep}
                // Your new prop: tells the node if it should show up based on progress
                previousCompleted={wasPreviousDone}
                onToggle={() => {
                  // Only allow opening the menu for days we have reached
                  if (dot.id <= currentStep) {
                    setSelectedStep(dot.id);
                  }
                }}
              />
            );
          })}
      </div>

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

      {selectedStep !== 0 && (
        <TaskMenu
          dayId={selectedStep}
          isCurrent={selectedStep === currentStep}
          onClose={() => setSelectedStep(0)}
          onDayComplete={handleLiveComplete} // Pass the new function
        />
      )}
    </main>
  );
}
