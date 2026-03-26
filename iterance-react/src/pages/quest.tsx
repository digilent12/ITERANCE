import { useState, useEffect } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";
import { useAuth } from "../services/authContext";
import { supabase } from "../supabase-client";
import { timeManager } from "../services/timeManager";

export default function QuestPage() {
  const { profile, loading } = useAuth();
  const [isDataReady, setIsDataReady] = useState(false);

  // -- Minimal State --
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedStep, setSelectedStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // If we have a profile, set the data
    if (profile?.currentDay) {
      setCurrentStep(profile.currentDay);
      setIsDataReady(true);
    }
    // If loading is finished and there IS no profile,
    // we need to resolve the "ready" state so it doesn't hang
    else if (!loading && !profile) {
      setIsDataReady(true);
    }
  }, [profile, loading]);

  const handleResetDay = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      await Promise.all([
        supabase
          .from("profiles")
          .update({
            currentDay: 1,
            goals_locked: false,
            day_completed: false,
            previous_done: true,
          })
          .eq("id", profile?.id),
        supabase.from("tasks").delete().eq("user_id", profile?.id),
      ]);
      setCurrentStep(1);
      setSelectedStep(0);
    } catch (err) {
      console.error("Reset failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLiveComplete = async () => {
    if (isProcessing || !profile?.id) return;
    setIsProcessing(true);
    const nextDay = currentStep + 1;

    try {
      await supabase
        .from("profiles")
        .update({
          currentDay: nextDay,
          goals_locked: true,
          day_completed: true,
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
  };

  const handleCompleteDay = async () => {
    if (isProcessing || !profile?.id) return;
    setIsProcessing(true);

    try {
      const dayToCheck = profile.currentDay - 1;
      const { data: tasks } = await supabase
        .from("tasks")
        .select("is_completed")
        .eq("user_id", profile.id)
        .eq("day_id", dayToCheck);

      const isDayComplete =
        tasks && tasks.length > 0 && tasks.every((t) => t.is_completed);

      if (isDayComplete || profile.currentDay === 1) {
        await Promise.all([
          supabase
            .from("profiles")
            .update({
              goals_locked: false,
              day_completed: false,
              previous_done: true,
            })
            .eq("id", profile.id),
          supabase
            .from("tasks")
            .delete()
            .eq("user_id", profile.id)
            .eq("day_id", dayToCheck),
        ]);
      } else {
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
      if (!profile?.id || isProcessing) return;
      const isNewDay = await timeManager.isNewDay(profile.id);
      if (isNewDay && selectedStep === 0) {
        await handleCompleteDay();
        await timeManager.updateStoredDate(profile.id);
      }
    };
    initializeQuest();
  }, [profile?.id]);

  if (loading || !isDataReady) {
    return (
      <div className="min-h-screen flex items-center bg-black justify-center text-white font-mono uppercase tracking-widest">
        Loading Quest...
      </div>
    );
    {
      console.log("Loading QUest");
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#0a0a0a] text-[#e0e0e0] flex flex-col items-center overflow-hidden">
      {/* Fixed Header */}
      <header className="relative z-20 w-full max-w-2xl mt-16 pt-15 px-8 flex justify-between items-end border-b border-white/5 ">
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-bold">
            The Continuous Struggle
          </h2>
          <h1 className="text-4xl font-serif italic text-white/90">Ascent</h1>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase text-orange-500 font-bold tracking-widest">
            Day
          </span>
          <p className="text-3xl font-mono leading-none">{currentStep}</p>
        </div>
      </header>

      {/* Vertical Track Section */}
      <section className="relative flex-1 w-full flex flex-col items-center justify-center">
        {/* The "Path" vertical line */}
        <div className="absolute h-full w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent" />

        <div className="relative flex flex-col items-center gap-20">
          {/* Future Node (Visual only) */}
          <div className="opacity-20 scale-90 blur-[1px]">
            <ProgressNode
              isCompleted={false}
              isActive={false}
              isSelected={false}
              isLocked={true}
              previousCompleted={true}
              onToggle={() => {}}
            />
          </div>

          {/* Main Node (The Boulder) */}
          <div className="relative group">
            <ProgressNode
              isActive={true}
              isCompleted={profile?.day_completed || false}
              isSelected={selectedStep === currentStep}
              isLocked={false}
              previousCompleted={true}
              onToggle={() => setSelectedStep(currentStep)}
            />

            {/* Context Label */}
            <div className="absolute left-full ml-10 top-1/2 -translate-y-1/2 whitespace-nowrap pointer-events-none">
              <p className="text-[10px] uppercase tracking-[0.3em] text-orange-500 font-bold">
                {profile?.day_completed ? "Burden Met" : "Present Task"}
              </p>
            </div>
          </div>

          {/* Previous Stack (Visual only) */}
          <div className="mt-4 flex flex-col items-center gap-4 opacity-10">
            <div className="w-10 h-[1px] bg-white" />
            <div className="w-6 h-[1px] bg-white" />
          </div>
        </div>
      </section>

      {/* Modal / Task Menu */}
      {selectedStep !== 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            onClick={() => setSelectedStep(0)}
          />
          <div className="relative w-full max-w-lg bg-[#0f0f0f] border border-white/10 shadow-2xl p-1">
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

      <footer className="mb-12 opacity-20">
        <span className="text-[9px] uppercase tracking-[0.6em]">
          Keep Pushing
        </span>
      </footer>
    </main>
  );
}
