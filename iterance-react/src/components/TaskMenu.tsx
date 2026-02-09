import { useState } from 'react';
import { supabase } from '../supabase-client';
// import TaskBox from "../components/taskBox"; // Use this when you're ready!

export default function TaskMenu({ dayId, isCurrent, onClose }) {
  const [newTask, setNewTask] = useState({title: ""});
  const [isTaskOpen, setTaskOpen] = useState(false);


  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
  e.preventDefault();

  const { error } = await supabase
    .from("tasks")
    .insert(newTask)
    .single();

  if (error) {
    console.error("Error adding task:", error.message);
  }

  setNewTask({ title: "" });
};



  const createTask = () => {
    setTaskOpen(true);
  };




  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/10 backdrop-blur-md">
      <div className="bg-black/80 p-10 flex flex-col rounded-2xl border-2 border-white/15 ring-2 ring-white/10 text-white max-w-[400px] h-auto overflow-y-auto px-6 mx-4">
        <h2>Content for Day {dayId}</h2>
        <h1>TASKS</h1>

        <div className="">
          {/* Your Task List would go here */}
        </div>

        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-red-500 rounded transition-all duration-300 ease-in-out hover:scale-110"
        >
          Close
        </button>

        {/* Cleaned up conditional rendering */}
        {isCurrent && (
          isTaskOpen ? (
            <div className="relative w-fit mx-auto">
              <form onSubmit={handleSubmit}>
                <input
                  className="bg-linear-to-b from-white/5 to-black/10 border-2 border-white/10
                            p-2 rounded-xl m-2 pr-10 max-width"
                  type="text"
                  id="task-input"
                  onChange={(e) => setNewTask((prev) => ({...prev, title: e.target.value}))} // The state updates when the user types
                  placeholder=""
                />
            </form>

          </div>
          ) : (
            <button 
              onClick={createTask} 
              className="mt-2 px-2 py-2 bg-black border border-white/20 rounded transition-all duration-300 ease-in-out hover:scale-110"
            >
              Add Task
            </button>
          )
        )}
      </div>
    </div>
  );
}