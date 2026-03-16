import React from "react";
import { motion } from "framer-motion";

interface ProgressNodeProps {
  isCompleted: boolean;
  isActive: boolean;
  isSelected: boolean;
  isLocked: boolean;
  previousCompleted: boolean;
  onToggle: () => void;
  // removed style prop to let the parent handle layout
}

export default function ProgressNode({
  isCompleted,
  isActive,
  isSelected,
  isLocked,
  previousCompleted,
  onToggle,
}: ProgressNodeProps) {
  // Logic check: if the path hasn't reached here, hide it (optional)
  if (!previousCompleted && !isLocked) return null;

  return (
    <motion.div
      initial={false}
      animate={{
        scale: isSelected ? 1.15 : isActive ? 1.05 : 1,
        filter: isLocked
          ? "grayscale(1) opacity(0.3)"
          : "grayscale(0) opacity(1)",
      }}
      whileHover={!isLocked ? { scale: 1.1 } : {}}
      className="relative flex items-center justify-center p-4" // Use padding for click area
    >
      <button
        onClick={isLocked ? undefined : onToggle}
        className={`
          relative h-24 w-24 rounded-full transition-all duration-700 ease-in-out border
          bg-gradient-to-br from-zinc-800 via-black to-black
          shadow-[inset_0_2px_4px_rgba(255,255,255,0.3),10px_15px_30px_rgba(0,0,0,0.9)]
          
          ${isLocked ? "cursor-not-allowed border-transparent" : "cursor-pointer"}
          ${isActive ? "border-white/60 shadow-[0_0_25px_rgba(255,255,255,0.15)]" : "border-white/10"}
          ${isCompleted ? "border-orange-500/80 shadow-[0_0_40px_rgba(249,115,22,0.3)]" : ""}
          ${isSelected ? "ring-2 ring-white/20 ring-offset-4 ring-offset-black" : ""}
        `}
      >
        {/* Amber Core Glow */}
        <div
          className={`absolute inset-0 rounded-full transition-opacity duration-1000 ${isCompleted ? "opacity-40" : "opacity-0"}`}
          style={{
            background:
              "radial-gradient(circle at center, #f97316 0%, transparent 70%)",
          }}
        />

        {/* Glossy Surface Reflection */}
        <div className="absolute top-[10%] left-[15%] h-1/3 w-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-full blur-[2px] pointer-events-none" />

        {/* Day Number inside the boulder */}
        <span
          className={`text-xl font-mono tracking-tighter ${isActive ? "text-white" : "text-white/20"}`}
        >
          {/* If you pass the dayId as a prop, put it here */}
        </span>
      </button>
    </motion.div>
  );
}
