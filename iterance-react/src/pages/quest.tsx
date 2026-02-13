import { useState, useEffect } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";
import { useAuth } from "../services/authContext";
import { supabase } from "../supabase-client";
import { useSwipeable } from "react-swipeable";
import { swirlBG } from "../images/swirlBG.jpg";
export default function QuestPage() {
  const [isMobile, setIsMobile] = useState(false);
  const { session, profile, loading } = useAuth();
  const [swipeDirection, setSwipeDirection] = useState("None");
  const [debugActive, setDebugState] = useState(false);

  //////////////////////
  //DEBUG INFORMATION///
  /////////////////////
  const setDebug = () => {
    if (debugActive) {
      setDebugState(false);
    } else {
      setDebugState(true);
    }
  };
  ////////////////////////
  ///////////////////////

  // Add a quick check on mount
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Change these:
  const [currentStep, setCurrentStep] = useState(profile?.currentDay || 1);
  const [viewCenter, setViewCenter] = useState(profile?.currentDay || 1);
  const [selectedStep, setSelectedStep] = useState(0);
  const [totalDays, setTotalDays] = useState((profile?.currentDay || 1) + 1);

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

  const handleCompleteDay = async () => {
    const nextDay = currentStep + 1;

    // Update local state
    setCurrentStep(nextDay);
    setViewCenter(nextDay);
    setTotalDays(nextDay + 1);

    // Update Database
    const { error } = await supabase
      .from("profiles")
      .update({ currentDay: nextDay }) // Save the progress
      .eq("id", profile?.id);

    if (error) console.error("Update failed:", error.message);
  };

  const handlePrevDay = () => {
    if (viewCenter > 1) {
      setViewCenter((prev) => prev - 1); // Moves the "camera" back
    }
  };

  const handleResetDay = async () => {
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

    const { error } = await supabase
      .from("profiles")
      .update({ currentDay: 1 }) // Save the progress
      .eq("id", profile?.id);

    if (error) console.error("Update failed:", error.message);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (viewCenter < availableDay) {
        setViewCenter((prev) => prev + 1);
      }
    },
    onSwipedRight: () => {
      if (viewCenter > 1) {
        setViewCenter((prev) => prev - 1); // Moves the "camera" back
      }
    },
    preventScrollOnSwipe: true, // Optional: lock scrolling when swiping
  });

  useEffect(() => {
    if (profile?.currentDay) {
      setCurrentStep(profile.currentDay);
      setViewCenter(profile.currentDay);
      setTotalDays(profile.currentDay + 1);
    }
  }, [profile]);

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Loading Quest...
      </div>
    );
  return (
    <main
      {...handlers}
      className="w-full min-h-screen flex flex-col overflow-hidden items-center justify-center bg-black relative "
    >
      <img src="../images/swirlBG."></img>
      <div className="absolute inset-0 "></div>

      <div className="relative h-64 w-full rotate-[-15deg] ">
        <div className="absolute top-1/2 w-full h-[2px] bg-white/20"></div>

        {visibleNodes.map((dot) => {
          if (!dot) return null;

          const diff = dot.id - viewCenter;
          const gap = isMobile ? 60 : 30;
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

      <div className="flex gap-4 p-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full">
        <button
          className="px-6 py-2 text-white/50 font-bold"
          onClick={handlePrevDay}
          disabled={currentStep === 1}
        >
          Prev
        </button>
        <div className="w-px h-6 bg-white/10 self-center" />
        <button
          className="px-6 py-2  text-white/50 font-bold"
          onClick={handleNextDay}
          disabled={currentStep === totalDays}
        >
          Next
        </button>
      </div>
      <button
        onClick={setDebug}
        className=" text-white/30 rounded-full 
       transition-all py-1/2 px-2 duration-300 ease-in-out hover:text-orange-500/50 active:scale-95 z-20 absolute bottom-10"
      >
        | System Log Debug |
      </button>
      {debugActive ? (
        <div className="z-50 text-white mt-8 text-center">
          <p>Current Step: Day {currentStep}</p>
          <p>Total Days {totalDays}</p>

          <button
            className=""
            onClick={handleCompleteDay}
            disabled={currentStep === totalDays}
          >
            Complete Day
          </button>

          <button className="" onClick={handleResetDay}>
            DebugReset
          </button>
        </div>
      ) : (
        ""
      )}
      {selectedStep > 0 && (
        <TaskMenu
          dayId={selectedStep}
          isCurrent={selectedStep === currentStep}
          onClose={() => setSelectedStep(null)}
        />
      )}
    </main>
  );
}
