import { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabase-client";
import TaskBox from "../components/taskBox";

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
}

export default function TaskMenu({ dayId, isCurrent, onClose, user_id, id }) {
  const [newTask, setNewTask] = useState({ name: "" }); // Changed title to name
  const [isTaskOpen, setTaskOpen] = useState(false);
  const [tasksList, setTasks] = useState<Task[]>([]); // Initialize as empty array

  const pullList = async () => {
    // Select name to match your map logic
    const { error, data } = await supabase
      .from("tasks")
      .select("*")
      .eq("day_id", dayId);
      if (error) {
          console.error("Error Pulling Tasks:", error.message);
      } else {
        setTasks(data || []);
      }

    
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTask.name.trim()) return;

    const { error } = await supabase
      .from("tasks")
      .insert([{ title: newTask.name, day_id: dayId, is_completed: false }]); // Mapping to DB columns

    if (error) {
      console.error("Error adding task:", error.message);
    } else {
      setNewTask({ name: "" }); // This works because of value={newTask.name}
      setTaskOpen(false);
      pullList(); // <--- Refresh list so user sees the new task
    }
  };


  const deleteTask = async (id: number) => {
  

    const { error } = await supabase.from("tasks").delete().eq("id", id)

    if (error) {
      console.error("Error deleting task:", error.message);
    } else {
       pullList();
    }
    
  };

 
  // Runs once on mount
  useEffect(() => {
    pullList();
  }, [dayId]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/10 backdrop-blur-md">
      <div className="bg-black/80 p-10 flex flex-col rounded-2xl border-2 border-white/15 ring-2 ring-white/10 text-white max-w-[400px] w-full h-auto overflow-y-auto px-6 mx-4">
        <h2 className="opacity-50 text-sm">Content for Day {dayId}</h2>
        <h1 className="text-xl font-bold mb-4">TASKS</h1>

        <div className="flex flex-col gap-2 mb-4">
          {tasksList.map((task: Task) => (
            <TaskBox
              key={task.id}
              // If your DB has 'title', change task.name to task.title
              taskName={task.title}
              isCompleted={task.is_completed}
              onDelete={deleteTask}
              id={task.id}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {isCurrent &&
            (isTaskOpen ? (
              <form onSubmit={handleSubmit}>
                <input
                  autoFocus
                  value={newTask.name} // Keeps state and UI in sync
                  className="bg-white/5 border-2 border-white/10 p-2 rounded-xl w-full text-white outline-none focus:border-red-500"
                  type="text"
                  onChange={(e) => setNewTask({ name: e.target.value })}
                  placeholder="Enter task..."
                />
              </form>
            ) : (
              <button
                onClick={() => setTaskOpen(true)}
                className="mt-2 py-2 bg-black border border-white/20 rounded-xl hover:bg-white/5 transition-all"
              >
                Add Task
              </button>
            ))}

          <button
            onClick={onClose}
            className="mt-4 py-2 bg-red-600 rounded-xl font-bold hover:bg-red-500 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

