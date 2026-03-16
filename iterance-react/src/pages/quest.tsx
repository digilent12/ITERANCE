import { useState, useEffect } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";
import { useAuth } from "../services/authContext";
import { supabase } from "../supabase-client";
//import { useSwipeable } from "react-swipeable";
import { timeManager } from "../services/timeManager";
import bg1 from "../images/bg1.png";
import bg2 from "../images/bg2.png";
import bg3 from "../images/bg3.png";
import mist from "../images/mist.png";

export default function QuestPage() {
  const { profile, loading } = useAuth();
  const [isDataReady, setIsDataReady] = useState(false);

  // -- State --
  const [isMobile, setIsMobile] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [viewCenter, setViewCenter] = useState(1);
  const [selectedStep, setSelectedStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // -- Derived State --
  // const totalDays = currentStep + 1;
  // const availableDay = totalDays - 1;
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
      setIsDataReady(true); // Data is now synced
    }
  }, [profile]);
  /*
  const handleNextDay = () => {
    if (viewCenter < availableDay) setViewCenter((prev) => prev + 1);
  };

  const handlePrevDay = () => {
    if (viewCenter > 1) setViewCenter((prev) => prev - 1);
  };
*/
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
          .update({ currentDay: 1, goals_locked: false, previous_done: true })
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
    const nextDay = currentStep + 1;

    try {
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
    } catch (err) {
      console.error("Live update failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleContinueJourney = () => {
    const nextDay = currentStep + 1;
    setCurrentStep(nextDay);
    setSelectedStep(nextDay);
    setViewCenter(nextDay);
  };

  // 2. DAILY UNLOCK (The "New Day" wake-up call)
  // 2. DAILY UNLOCK (The "New Day" wake-up call)
  // QuestPage.tsx

  const handleCompleteDay = async () => {
    if (isProcessing || !profile?.id) return;
    setIsProcessing(true);

    try {
      // 1. Check the DB for the day you were JUST on.
      // If you are on Day 3 now, we check if Day 2 tasks were all finished.
      const dayToCheck = profile.currentDay - 1;

      const { data: tasks } = await supabase
        .from("tasks")
        .select("is_completed")
        .eq("user_id", profile.id)
        .eq("day_id", dayToCheck);

      const isDayComplete =
        tasks && tasks.length > 0 && tasks.every((t) => t.is_completed);

      if (isDayComplete || profile.currentDay === 1) {
        // SUCCESS: They finished yesterday. Unlock today's goals.
        await Promise.all([
          supabase
            .from("profiles")
            .update({
              goals_locked: false,
              day_completed: false,
              previous_done: true,
            })
            .eq("id", profile.id),
          // Important: Only delete tasks if you want a clean slate for the new day
          supabase
            .from("tasks")
            .delete()
            .eq("user_id", profile.id)
            .eq("day_id", dayToCheck),
        ]);
        console.log("New day unlocked!");
      } else {
        // FAILURE: They didn't finish. Reset to Day 1.
        console.log("Yesterday wasn't finished. Resetting...");
        await handleResetDay();
      }
    } catch (err) {
      console.error("Completion check failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    const initializeQuest = async () => {
      if (!profile?.id || isProcessing) return; // Don't interrupt if we are mid-save

      const isNewDay = await timeManager.isNewDay(profile.id);
      if (isNewDay && selectedStep === 0) {
        // Only reset if the menu is closed
        await handleCompleteDay();
        await timeManager.updateStoredDate(profile.id);
      }
    };
    initializeQuest();
  }, [profile?.id]);
  /*
  const handlers = useSwipeable({
    onSwipedLeft: handleNextDay,
    onSwipedRight: handlePrevDay,
    preventScrollOnSwipe: true,
  });
  */

  if (loading || !isDataReady) {
    return (
      <div className="min-h-screen flex items-center bg-black justify-center text-white">
        Loading Quest...
      </div>
    );
  }
  return (
    <main className="min-h-screen w-full bg-[#0a0a0a] text-[#e0e0e0] flex flex-col items-center overflow-y-auto pb-20">
      {/* Subtle Progress Header */}
      <header className="w-full max-w-2xl mt-12 px-6 flex justify-between items-end border-b border-white/10 pb-4">
        <div>
          <h1 className="text-xs uppercase tracking-[0.3em] text-white/40 font-bold">
            The Ascent
          </h1>
          <p className="text-3xl font-serif italic">Day {currentStep}</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase text-orange-500/80 font-bold tracking-widest">
            Status
          </span>
          <p className="text-sm font-mono">
            {profile?.goals_locked ? "Locked" : "Active"}
          </p>
        </div>
      </header>

      {/* The Central Focus: The Boulder */}
      <section className="relative flex-1 w-full max-w-md flex flex-col items-center justify-center py-20">
        {/* Visual representation of the "Hill" - simple CSS line */}
        <div className="absolute left-1/2 -translate-x-1/2 h-full w-[1px] bg-gradient-to-b from-transparent via-white/20 to-transparent z-0" />

        {/* The Current Node - "The Boulder" */}
        <button
          onClick={() => setSelectedStep(currentStep)}
          disabled={isProcessing}
          className={`
            group relative z-10 w-48 h-48 rounded-full 
            flex items-center justify-center
            transition-all duration-500 ease-out
            ${
              profile?.day_completed
                ? "bg-orange-500/10 border-2 border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.2)]"
                : "bg-[#111] border border-white/20 hover:border-white/50"
            }
          `}
        >
          {/* Inner Textures/Labels */}
          <div className="text-center">
            <span className="block text-[10px] uppercase tracking-tighter text-white/40 group-hover:text-white transition-colors">
              {profile?.day_completed ? "Completed" : "Current Task"}
            </span>
            <span className="text-4xl font-light tracking-widest">
              {currentStep}
            </span>
          </div>

          {/* Sisyphus Silhouette or Icon - Optional */}
        </button>

        {/* Previous Days (Visual Stack) */}
        <div className="mt-12 space-y-4 opacity-40">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-12 h-1 border border-white/20 mx-auto" />
          ))}
        </div>
      </section>

      {/* Task Menu Overlay */}
      {selectedStep !== 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
          {/* Backdrop blur feels modern but expensive; use a solid semi-transparent black for "weight" */}
          <div
            className="absolute inset-0 bg-black/90"
            onClick={() => setSelectedStep(0)}
          />

          <div className="relative w-full max-w-xl bg-[#111] border border-white/10 shadow-2xl rounded-sm p-6 overflow-y-auto max-h-[90vh]">
            <TaskMenu
              dayId={selectedStep}
              isCurrent={selectedStep === currentStep}
              onClose={() => setSelectedStep(0)}
              onDayComplete={handleLiveComplete}
              continueJourney={handleContinueJourney}
            />
          </div>
        </div>
      )}
    </main>
  );
}
