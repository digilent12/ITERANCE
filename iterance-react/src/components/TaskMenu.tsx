// Inside your Test.jsx
export default function TaskMenu({ dayId, isCurrent, onClose }) {

    const newTask = () => {


    }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80">
      <div className="bg-slate-800 p-8 rounded-2xl border-2 border-white text-white">
        <h2>Content for Day {dayId}</h2>
        
        <button onClick={onClose} className="mt-4 px-4 py-2 bg-red-500 rounded transition-all duration-300 ease-in-out hover:scale-110 ">
          Close
        </button>
        {isCurrent ? <button onClick={newTask} className="mt-2 px-2 py-2 bg-black rounded transition-all duration-300 ease-in-out hover:scale-110 "> Add Task</button> : ""}
        
      </div>
    </div>
  );
}