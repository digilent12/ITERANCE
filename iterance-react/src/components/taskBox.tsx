import { useState, TouchEvent, MouseEvents } from "react";

export default function TaskBox({ taskName, isCompleted }) {
  const [isBeingHeld, updateHeld] = useState(false);

  const mouseisdown = () => {
    updateHeld(true);
  };

  const mouseisup = () => {
    updateHeld(false);
  };
  return (
    <div
      className="bg-linear-to-b from-white/10 to-transparent border border-white/10 
                 p-4 rounded-2xl m-2 w-full max-w-sm flex items-center justify-between
                 transition-all duration-300 ease-in-out hover:bg-white/15 active:scale-95"
    >
      <span className="text-white font-medium tracking-wide">
        {taskName || "Push the Boulder"}
      </span>

      {/* The Status Indicator */}
      <button
        onMouseDown={mouseisdown}
        onMouseUp={mouseisup}
        className={`w-8 h-8 rounded-full border-2 transition-all 
        ${isCompleted ? "bg-red-500 border-red-500" : "border-white/20"}`}
      ></button>
    </div>
  );
}
