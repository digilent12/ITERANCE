import { useState } from "react";
interface ProgressNodeProps {
  position: string;
  isCompleted: boolean;
  isActive: boolean;
  isUnlocked: boolean;
  onToggle: () => void;
}
export default function ProgressNode({
  position,
  isCompleted,
  isActive,
  isUnlocked,
  onToggle,
}: ProgressNodeProps) {
  return (
    <>
      <button
        className={`
          hover:bg-white/50 hover:border-white/70 transition duration-300 ease-in-out hover:scale-110
           absolute ${position} top-1/2 left-1/2 -translate-x-1/2  h-20 w-20 border-4 rounded-full -translate-y-1/2 
          ${isCompleted ? "bg-red-500 border-red-100" : "bg-zinc-800"}
          ${isActive ? "ring-4 ring-yellow-400" : ""}
          ${isUnlocked ? "border-white" : "border-black"}`}
        onClick={onToggle}
      ></button>
    </>
  );
}
