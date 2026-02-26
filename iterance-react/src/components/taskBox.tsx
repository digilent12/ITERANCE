import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTrashAlt } from "react-icons/fa";

export default function TaskBox({
  taskName,
  isCompleted,
  onDelete,
  onComplete,
  id,
  isActive,
  isLockedIn,
}: any) {
  const [isBeingHeld, setIsBeingHeld] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTimer = () => {
    if (!isLockedIn || isCompleted || !isActive) return;
    setIsBeingHeld(true);

    if (window.navigator.vibrate) window.navigator.vibrate(15);

    timerRef.current = setTimeout(() => {
      onComplete(id);
      setIsBeingHeld(false);
      if (window.navigator.vibrate) window.navigator.vibrate([40, 40]);
    }, 2000);
  };

  const cancelTimer = () => {
    setIsBeingHeld(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full flex justify-center group"
    >
      <div
        className={`relative w-full max-w-sm transition-transform duration-200 ${isBeingHeld ? "scale-95" : ""}`}
      >
        {/* 1. Changed outer container to a <div> */}
        <div
          onMouseDown={startTimer}
          onMouseUp={cancelTimer}
          onMouseLeave={cancelTimer}
          onTouchStart={startTimer}
          onTouchEnd={cancelTimer}
          // Added cursor pointer to maintain button feel
          className={`
          cursor-pointer relative p-5 rounded-2xl w-full flex items-center justify-between
          border-2 transition-all duration-300 overflow-hidden select-none
          ${isBeingHeld && !isCompleted && isLockedIn ? "animate-shake border-orange-500/50 bg-prange-500/5" : "border-white/10"}
          ${isCompleted ? "bg-linear-to-b from-orange-400/60 to-orange-600/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]" : ""}
        `}
        >
          {/* Internal Progress Bar */}
          {isBeingHeld && isLockedIn && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 2, ease: "linear" }}
              className="absolute inset-0 bg-emerald-500/10 pointer-events-none"
            />
          )}

          <div className="flex items-center gap-3 z-10">
            <div
              className={`w-2 h-2 rounded-full ${isCompleted ? "bg-orange-400 animate-pulse" : "bg-white/20"}`}
            />
            <span className="font-medium tracking-wide transition-all">
              {taskName}
            </span>
          </div>

          {/* 2. The inner button is now the only <button> in this branch */}
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevents triggers on the parent div
              onDelete(id);
            }}
            className={`z-20 p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded-xl transition-all text-white/40 hover:text-red-500
            ${isActive ? "" : "invisible"}
            ${isLockedIn ? "invisible" : ""}
          `}
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
