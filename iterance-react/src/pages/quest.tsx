import { useState } from "react";
import ProgressNode from "../components/ProgressNode";
import TaskMenu from "../components/TaskMenu";

export default function QuestPage() {
  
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
    setViewCenter(prev => prev + 1);
  }
};

  const handleCompleteDay = () => {
  if (currentStep === availableDay) {
    // If they finished the newest day, unlock a brand new one
    setTotalDays(prev => prev + 1);
  }
  setCurrentStep(prev => prev + 1);
  setViewCenter(prev => prev + 1);
};

  const handlePrevDay = () => {
    if (viewCenter > 1) {
      setViewCenter(prev => prev - 1); // Moves the "camera" back
    }
  };

  return (
    <main className="w-full min-h-screen flex flex-col items-center justify-center bg-slate-900 relative">
      <div className="absolute inset-0 bg-black/50"></div>
      
      <div className="relative h-64 w-full rotate-[-15deg]">
        <div className="absolute top-1/2 w-full h-1 bg-white"></div>
        
        {/* THIS IS THE PART YOU WERE STUCK ON */}
        {visibleNodes.map((dot) => {
          if (!dot) return null;
          // Calculation happens INSIDE the map so 'dot' is known
          let dynamicPosition = "";
          if (dot.id < viewCenter) dynamicPosition = "left-[20%]";
          else if (dot.id === viewCenter) dynamicPosition = "left-[50%]";
          else dynamicPosition = "left-[80%]";

          return (
            <ProgressNode
              key={dot.id}
              position={dynamicPosition}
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