import { useState, useRef, TouchEvent, MouseEvents } from "react";

export default function TaskBox({
  taskName,
  isCompleted,
  onDelete,
  onComplete,
  id,
  isActive,
}: TaskBoxProps) {
  const [isBeingHeld, updateHeld] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTimer = () => {
    updateHeld(true);
    timerRef.current = setTimeout(() => {
      onComplete(id);
      updateHeld(false);
    }, 2000);
  };

  const cancelTimer = () => {
    updateHeld(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div className="relative group">
      {/* 1. WRAPPER DIV: This handles the shake so it doesn't fight the button's scale */}
      <div className={`${isBeingHeld && !isCompleted ? "animate-shake" : ""}`}>
        <button
          className={`
            p-4 rounded-2xl m-2 w-full max-w-sm flex items-center justify-between
            transition-all duration-300 ease-in-out hover:bg-white/15 active:scale-95
            
            ${
              isCompleted
                ? "bg-gradient-to-b from-emerald-500 to-emerald-800 border-emerald-100 border-2 ring-1 ring-emerald-800"
                : "bg-gradient-to-b from-white/10 to-white/5 border border-white/10"
            }
            
          
            ${isBeingHeld ? "shake-hard" : ""}
          `}
          {...(isActive
            ? {
                onMouseDown: startTimer,
                onMouseUp: cancelTimer,
                onMouseLeave: cancelTimer,
                onTouchStart: startTimer,
                onTouchEnd: cancelTimer,
              }
            : {})}
        >
          <span className="text-white font-medium tracking-wide">
            {taskName || "Push the Boulder"}
          </span>
        </button>
      </div>
      {isActive ? (
        <button
          className="w-8 h-8 rounded-full border-2 border-white/20 text-white/50 transition-all hover:text-red-500 hover:border-red-500 absolute right-6 top-1/2 -translate-y-1/2 z-20"
          onClick={() => onDelete(id)}
        >
          ✕
        </button>
      ) : (
        ""
      )}
    </div>
  );
}
