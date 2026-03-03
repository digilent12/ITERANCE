import React from "react";
import { motion } from "framer-motion";

interface ProgressNodeProps {
  isCompleted: boolean;
  isActive: boolean;
  isSelected: boolean;
  isLocked: boolean;
  previousCompleted: boolean;
  style?: React.CSSProperties;
  onToggle: () => void;
  label?: string;
}

export default function ProgressNode({
  style,
  isCompleted,
  isActive,
  isSelected,
  isLocked,
  previousCompleted,
  onToggle,
  label = "Goal",
}: ProgressNodeProps) {
  if (!previousCompleted && !isLocked) return null;

  return (
    <motion.div
      style={style}
      initial={false}
      animate={{
        scale: isSelected ? 1.15 : isActive ? 1.05 : 1,
        y: isSelected ? -10 : 0,
      }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      className="top-1/2 absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
    >
      {/* The Obsidian Sphere */}
      <button
        onClick={isLocked ? undefined : onToggle}
        className={`
          relative h-22 w-22 rounded-full transition-all duration-700 ease-in-out border
          
          /* The Base: Deep Obsidian Gradient */
          bg-gradient-to-br from-zinc-800 via-black to-black
          
          /* Lighting: A sharp rim light on top, heavy shadow on bottom */
          shadow-[inset_0_2px_4px_rgba(255,255,255,0.3),10px_15px_30px_rgba(0,0,0,0.9)]

          /* Logic: Locked vs Active vs Completed */
          ${isLocked ? "opacity-20 border-transparent cursor-not-allowed" : "cursor-pointer"}
          
          /* Active State: Higher contrast white border */
          ${isActive ? "border-white/60 shadow-[0_0_20px_rgba(255,255,255,0.1)]" : "border-white/10"}
          
          /* Completed State: Internal Amber Glow (No cracks) */
          ${isCompleted ? "border-orange-500/80 bg-gradient-to-br from-orange-950/40 via-black to-black shadow-[0_0_40px_rgba(249,115,22,0.3)]" : ""}
          
          /* Selection Ring */
          ${isSelected ? "ring-2 ring-white/20 ring-offset-4 ring-offset-transparent" : ""}
        `}
      >
        {/* The "Core": A subtle internal glow when completed */}
        <div
          className={`absolute inset-0 rounded-full transition-opacity duration-1000 
          ${isCompleted ? "opacity-40" : "opacity-0"}`}
          style={{
            background:
              "radial-gradient(circle at center, #f97316 0%, transparent 70%)",
          }}
        />

        {/* Glossy Surface Reflection */}
        <div className="absolute top-[10%] left-[15%] h-1/3 w-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-full blur-[2px] pointer-events-none" />
      </button>
    </motion.div>
  );
}
