import { useState, useEffect } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";

export default function QuestPage() {
  const [isMobile, setIsMobile] = useState(false);

  // Add a quick check on mount
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const [currentStep, setCurrentStep] = useState(1);
  const [viewCenter, setViewCenter] = useState(1);
  const [selectedStep, setSelectedStep] = useState(0);
  const [totalDays, setTotalDays] = useState(2);

  // 1. Logic to decide which 3 nodes to show
  const visibleIds = [viewCenter - 1, viewCenter, viewCenter + 1];
  // Total Days is simply the length of this array
  const availableDay = totalDays - 1;
  const visibleNodes = visibleIds
    .map((id) => {
      if (id <= 0) return null;
      return {
        id: id,
      };
    })
    .filter(Boolean);

  // 2. Button Logic
  const handleNextDay = () => {
    // We want to be able to look at the locked day,
    // so we allow viewCenter to reach totalDays
    if (viewCenter < availableDay) {
      setViewCenter((prev) => prev + 1);
    }
  };

  const handleCompleteDay = () => {
    if (currentStep === availableDay) {
      // If they finished the newest day, unlock a brand new one
      setTotalDays((prev) => prev + 1);
    }
    setCurrentStep((prev) => prev + 1);
    setViewCenter((prev) => prev + 1);
  };

  const handlePrevDay = () => {
    if (viewCenter > 1) {
      setViewCenter((prev) => prev - 1); // Moves the "camera" back
    }
  };

  const handleResetDay = () => {
    setTotalDays(2);
    setCurrentStep(1);
    setSelectedStep(0);

    // Create a timer that moves the "camera" back every 300ms
    const rollback = setInterval(() => {
      setViewCenter((prev) => {
        if (prev <= 1) {
          clearInterval(rollback); // Stop when we hit the start
          return 1;
        }
        return prev - 1;
      });
    }, 300); // Adjust this speed to match your transition duration
  };
  return (
    <main className="w-full min-h-screen flex flex-col items-center justify-center bg-slate-900 relative">
      <div className="absolute inset-0 bg-black/50"></div>

      <div className="relative h-64 w-full rotate-[-15deg] overflow-hidden">
        <div className="absolute top-1/2 w-full h-1 bg-white"></div>

        {visibleNodes.map((dot) => {
          if (!dot) return null;

          const diff = dot.id - viewCenter;

          // The logic:
          // On Mobile, gap is 100% (only one visible)
          // On Desktop, gap is 30% (so we see -30%, 0%, +30%)
          const gap = isMobile ? 100 : 30;
          const leftValue = 50 + diff * gap;

          return (
            <ProgressNode
              key={dot.id}
              style={{
                left: `calc(${leftValue}% )`, // Change 'mobileOffset' to 'desktopOffset' for the old look
                transition: "left 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              isCompleted={dot.id < currentStep}
              isActive={dot.id === currentStep}
              isSelected={dot.id === selectedStep}
              isLocked={dot.id > availableDay}
              onToggle={() => {
                // Only allow opening the component if the day is NOT locked
                if (dot.id <= availableDay) {
                  setSelectedStep(dot.id);
                } else {
                  console.log("Can't open a locked day!");
                  // Trigger your shake animation here if you want!
                }
              }}
            />
          );
        })}
      </div>

      <div className="z-50 flex gap-4 mt-12">
        <button
          className="px-6 py-2 bg-white text-black rounded-full font-bold"
          onClick={handlePrevDay}
          disabled={currentStep === 1}
        >
          Previous Day
        </button>

        <button
          className="px-6 py-2 bg-white text-black rounded-full font-bold"
          onClick={handleCompleteDay}
          disabled={currentStep === totalDays}
        >
          Complete Day
        </button>

        <button
          className="px-6 py-2 bg-white text-black rounded-full font-bold"
          onClick={handleNextDay}
          disabled={currentStep === totalDays}
        >
          Next Day
        </button>

        <button
          className="px-6 py-2 bg-white text-black rounded-full font-bold"
          onClick={handleResetDay}
        >
          DebugReset
        </button>
      </div>

      <div className="z-50 text-white mt-8 text-center">
        <p>Current Step: Day {currentStep}</p>
        <p>Viewing: Day {viewCenter}</p>
        <p>Total Days {totalDays}</p>
        <p>Available Days {availableDay}</p>
        <p>Selected Step {selectedStep}</p>
      </div>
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
