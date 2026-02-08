interface ProgressNodeProps {
  isCompleted: boolean;
  isActive: boolean;
  isSelected: boolean;
  isLocked: boolean;
  style?: React.CSSProperties;
  onToggle: () => void;
}
export default function ProgressNode({
  style,
  isCompleted,
  isActive,
  isSelected,
  isLocked,
  onToggle,
}: ProgressNodeProps) {
  return (
    <>
      <button
        className={`
    /* Base Styles */
    absolute transition-all duration-700 ease-in-out top-1/2 -translate-x-1/2 -translate-y-1/2 
    h-20 w-20 border-4 rounded-full transition-all duration-300 ease-in-out 
    
    /* State: Completed */
    ${isCompleted ? "bg-red-500 border-red-100 scale-90" : "bg-zinc-800"}
    
    /* State: Active (The one they are on) */
    ${isActive ? "ring-4 ring-yellow-400 scale-110" : ""}
    
    /* State: Selected (The one they clicked) */
    ${isSelected ? "ring-[10px] ring-green-800" : ""}
    
    /* State: Locked (Future nodes) */
    ${
      isLocked
        ? "border-black opacity-50 cursor-not-allowed"
        : "border-white hover:scale-110 cursor-pointer"
    }
  `}
        onClick={isLocked ? undefined : onToggle} // Prevent clicking if locked
        style={style}
      ></button>
    </>
  );
}
