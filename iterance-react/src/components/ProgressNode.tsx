import rockTexture from "../images/cracks.png";
interface ProgressNodeProps {
  isCompleted: boolean;
  isActive: boolean;
  isSelected: boolean;
  isLocked: boolean;
  previousCompleted: boolean;
  style?: React.CSSProperties;
  onToggle: () => void;
}
export default function ProgressNode({
  style,
  isCompleted,
  isActive,
  isSelected,
  isLocked,
  previousCompleted,
  onToggle,
}: ProgressNodeProps) {
  return (
    <>
      <button
        className={`
    /* Base Styles */
    absolute transition-all duration-700 ease-in-out top-1/2 -translate-x-1/2 -translate-y-1/2 
    h-20 w-20 border-2 rounded-[45%_55%_60%_50%] transition-all duration-1000 ease-in-out bg-radial from-zinc-800 from-30% to-black  shadow-[0_0_20px_rgba(0,0,0,0.8)]
    
    
    /* State: Completed */
    ${isCompleted ? " scale-90 ring-[1px] ring-green-800" : ""}
    
    /* State: Active (The one they are on) */
    ${isActive ? " scale-110 ring-[1px] ring-white/100" : ""}
    
    /* State: Selected (The one they clicked) */
    ${isSelected ? "ring-[1px] ring-green-800" : ""}
    
    /* State: Locked (Future nodes) */
    ${isLocked ? "invisible border-white/5" : "border-white/10 cursor-pointer"}

    ${previousCompleted ? "visible" : "invisible"}
  `}
        onClick={isLocked ? undefined : onToggle} // Prevent clicking if locked
        style={style}
      >
        <div
          className={`absolute inset-0 opacity-60 mix-blend-overlay transition-opacity duration-1000
        ${isCompleted ? "opacity-100" : "opacity-40"}`}
          style={{
            backgroundImage: `url(${rockTexture})`, // Replace with your variable
            backgroundSize: "cover",
          }}
        />
      </button>
    </>
  );
}
