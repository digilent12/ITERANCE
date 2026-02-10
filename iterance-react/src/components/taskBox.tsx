import { useState, TouchEvent, MouseEvents } from "react";


interface TaskBoxProps {
  id: number;
  taskName: string;
  onDelete: (id: number) => void; // Tell TS this is a function that takes an ID
  isCompleted: boolean;
}

export default function TaskBox({ taskName, isCompleted, onDelete , id}: TaskBoxProps) {
  const [isBeingHeld, updateHeld] = useState(false);


  const mouseisdown = () => {
    updateHeld(true);
  };

  const mouseisup = () => {
    updateHeld(false);
  };


  return (
    <div className="relative">
      <button
      className={`bg-linear-to-b from-white/10 to-transparent border border-white/10 
                 p-4 rounded-2xl m-2 w-full max-w-sm flex items-center justify-between
                 transition-all duration-300 ease-in-out hover:bg-white/15 active:scale-95
                 ${isCompleted ? "bg-red-500 border-red-500" : "border-white/20"}`}
                 onMouseDown={mouseisdown}
        onMouseUp={mouseisup}
        
    >
      <span className="text-white font-medium tracking-wide">
        {taskName || "Push the Boulder"}
      </span>

      {/* The Status Indicator */}
     
     
    </button>
     <button
        
        className="w-8 h-8 rounded-full border-2 transition-all duration-300 ease-in-out hover:scale-110 active:scale-95 absolute right-2 top-1/2 -translate-y-1/2"
        onClick={() => onDelete(id)}
        
      >X</button>
    </div>
  );
}
