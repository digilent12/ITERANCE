import { useState } from "react";
import ProgressNode from "../components/ProgressNode";

export default function QuestPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [unlockedSteps, setUnlockedSteps] = useState(2);
  const [unlockedPages, setUnlockedPages] = useState(0);

  const nodeDots = [
    { id: 1, label: "Yesterday", position: "left-[20%]" },
    { id: 2, label: "Today", position: "left-[50%]" },
    { id: 3, label: "Tomorrow", position: "left-[80%]" },
  ];

  return (
    <main className="w-full min-h-screen flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat">
      <div className="absolute inset-0 bg-black/50 z-[5]"></div>
      <div className="relative h-64 w-full  rotate-[-15deg] z-20">
        <div className="absolute top-1/2 w-full h-1 bg-white"></div>
        {nodeDots.map((dot) => (
          <ProgressNode
            key={dot.id}
            position={dot.position}
            isCompleted={dot.id < currentStep}
            isActive={dot.id === currentStep}
            isUnlocked={dot.id > currentStep}
            onToggle={() => {
              // RULE: You can only click the 'Active' dot.
              // This prevents clicking 'Tomorrow' (ID 3) while you are on 'Today' (ID 2).
              if (dot.id === currentStep) {
                // 1. Move Sisyphus to the next step
                const nextStep = currentStep + 1;
                setCurrentStep(nextStep);

                // 2. Update the "Highest Unlocked" int if we just moved past it
                if (nextStep > unlockedSteps) {
                  setUnlockedSteps(nextStep);
                }

                // 3. Page Logic: If we just finished the 3rd dot of the page
                if (dot.id % 3 === 0) {
                  setUnlockedPages((prev) => prev + 1);
                  // You might trigger a "Next Page" animation here
                }
              }
            }}
          />
        ))}
      </div>

      <h1>{currentStep}</h1>
      <h1>{unlockedSteps}</h1>
      <h1>{unlockedPages}</h1>
    </main>
  );
}
