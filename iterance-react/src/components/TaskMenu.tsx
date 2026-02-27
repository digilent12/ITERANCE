import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../supabase-client";
import TaskBox from "./taskBox";
import { useAuth } from "../services/authContext";

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
}

interface TaskMenuProps {
  dayId: number; // or string, depending on your logic
  isCurrent: boolean;
  onClose: () => void;
}

export default function TaskMenu({ dayId, isCurrent, onClose }: TaskMenuProps) {
  const [newTask, setNewTask] = useState("");
  const [isTaskOpen, setTaskOpen] = useState(false);
  const [tasksList, setTasks] = useState<Task[]>([]);
  const [isLocked, setTasksLocked] = useState(false);
  const { profile } = useAuth();

  const pullList = useCallback(async () => {
    if (!profile?.id) return;

    // Optional: Add a loading state here
    // setIsLoading(true);

    try {
      // Run both queries in parallel to save time
      const [taskResponse, lockResponse] = await Promise.all([
        supabase
          .from("tasks")
          .select("*")
          .eq("day_id", dayId)
          .eq("user_id", profile.id),
        supabase
          .from("profiles")
          .select("goals_locked")
          .eq("id", profile.id)
          .single(),
      ]);

      // Handle Task Data
      if (taskResponse.error) throw taskResponse.error;
      setTasks(taskResponse.data || []);

      // Handle Lock Data
      if (lockResponse.error) throw lockResponse.error;
      if (lockResponse.data) {
        setTasksLocked(lockResponse.data.goals_locked);
      }
    } catch (error) {
      // Optional: Add user-facing error toast here
    } finally {
      // setIsLoading(false);
    }
  }, [dayId, profile?.id]);

  useEffect(() => {
    pullList();
  }, [pullList]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    // Just add it to your local list
    const newEntry = {
      id: Date.now(), // We just use this for the React 'key'
      title: newTask,
      is_completed: false,
    };

    setTasks([...tasksList, newEntry]);
    setNewTask("");
    setTaskOpen(false);
  };

  const deleteTask = async (taskId: number) => {
    // Optimistic Update
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) pullList(); // Rollback on error
  };

  const handleToggleComplete = async (taskId: number) => {
    const task = tasksList.find((t) => t.id === taskId);
    if (!task) return;

    const newStatus = !task.is_completed;

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, is_completed: newStatus } : t,
      ),
    );

    const { error } = await supabase
      .from("tasks")
      .update({ is_completed: newStatus })
      .eq("id", taskId);

    if (error) pullList();
  };

  const handleLockGoals = async () => {
    // 1. Safety check: Don't push if there's nothing to save
    if (tasksList.length === 0) return;

    // 2. Prepare the clean payload
    const payload = tasksList.map((t) => ({
      title: t.title,
      is_completed: t.is_completed,
      user_id: profile?.id,
      day_id: dayId,
    }));

    // 3. Update the Profile AND Insert the Tasks
    // We do these together. If one fails, we handle it.
    setTasksLocked(true); // Optimistic UI update

    const { error: taskError } = await supabase.from("tasks").insert(payload);

    if (taskError) {
      console.error("Tasks failed to save:", taskError.message);
      setTasksLocked(false);
      return; // Stop here if tasks didn't save
    }

    // 4. Now that tasks are safe, lock the profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ goals_locked: true })
      .eq("id", profile?.id);

    if (profileError) {
      console.error("Profile failed to lock:", profileError.message);
      // Even if locking fails, your tasks are already saved!
    }
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-black/50 flex flex-col items-center rounded-3xl border shadow-2xl text-white max-w-[400px] w-full max-h-[80vh] p-8 transition-all duration-300
          ${isLocked ? "animate-shake border-orange-400/50" : " border-white/10"}
          `}
      >
        <div className="text-center mb-6">
          <h2 className="text-white/30 text-xs uppercase tracking-widest">
            Day {dayId}
          </h2>
          <h1 className="text-3xl font-bold tracking-tight">GOALS</h1>
        </div>

        <div className="w-full flex flex-col gap-3 overflow-y-auto overflow-x-hidden px-1 custom-scrollbar mb-6">
          <AnimatePresence mode="popLayout">
            {tasksList.map((task) => (
              <TaskBox
                key={task.id}
                id={task.id}
                taskName={task.title}
                isCompleted={task.is_completed}
                onDelete={deleteTask}
                onComplete={handleToggleComplete}
                isActive={isCurrent}
                isLockedIn={isLocked}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="w-full flex flex-col gap-3 border-t border-white/5 pt-6">
          {isCurrent &&
            (isTaskOpen ? (
              <form onSubmit={handleSubmit}>
                <input
                  autoFocus
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Enter task..."
                  className={`bg-white/5 border border-white/20 p-3 rounded-xl w-full text-white outline-none focus:border-emerald-500
                   
                    `}
                />
              </form>
            ) : (
              !isLocked && (
                <button
                  onClick={() => setTaskOpen(true)}
                  className="w-full py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                >
                  + New Task
                </button>
              )
            ))}
          <div className="flex flex-grid">
            <button
              onClick={onClose}
              className="w-full py-3 text-red-500 rounded-xl font-bold  hover:text-white transition-all"
            >
              Close Journal
            </button>
            {!isLocked && (
              <button
                onClick={handleLockGoals}
                className="w-full  text-white/50 rounded-xl font-bold  hover:text-white transition-all"
              >
                Lock Goals
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
