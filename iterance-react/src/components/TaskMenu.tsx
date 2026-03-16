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
  dayId: number;
  isCurrent: boolean;
  onClose: () => void;
  onDayComplete: () => void;
  continueJourney: () => void;
}

export default function TaskMenu({
  dayId,
  isCurrent,
  onClose,
  onDayComplete,
  continueJourney,
}: TaskMenuProps) {
  const { profile } = useAuth();
  const [newTask, setNewTask] = useState("");
  const [isTaskOpen, setTaskOpen] = useState(false);
  const [tasksList, setTasks] = useState<Task[]>([]);

  // FIX: Initialize isLocked based on logic so it doesn't flicker
  // If it's a past day, it's definitely locked. If it's current, we check profile.
  const [isLocked, setTasksLocked] = useState(() => {
    if (!isCurrent) return true;
    return profile?.goals_locked || false;
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const isEverythingDone =
    tasksList.length > 0 && tasksList.every((t) => t.is_completed);

  const pullList = useCallback(async () => {
    if (!profile?.id) return;
    try {
      const [taskResponse, lockResponse, previousResponse] = await Promise.all([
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
        supabase
          .from("profiles")
          .select("previous_done")
          .eq("id", profile.id)
          .single(),
      ]);

      if (taskResponse.data) setTasks(taskResponse.data);

      // 1. Calculate the lock status locally
      const goalsLocked = lockResponse.data?.goals_locked ?? false;
      const previousDone = previousResponse.data?.previous_done ?? false;

      // 2. Logic: It's locked if it's a past day,
      // OR if goals are manually locked,
      // OR if the previous day isn't finished (if that's your requirement).
      const shouldLock = !isCurrent || goalsLocked || !previousDone;

      // 3. Update state exactly once
      setTasksLocked(shouldLock);
    } catch (error) {
      console.error("Fetch failed:", error);
    } finally {
      setIsLoadingData(false);
    }
  }, [dayId, profile?.id, isCurrent]);

  useEffect(() => {
    pullList();
  }, [pullList]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const newEntry = { id: Date.now(), title: newTask, is_completed: false };
    setTasks([...tasksList, newEntry]);
    setNewTask("");
    setTaskOpen(false);
  };

  const deleteTask = async (taskId: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    await supabase.from("tasks").delete().eq("id", taskId);
  };

  const handleToggleComplete = async (taskId: number) => {
    const updatedTasks = tasksList.map((t) =>
      t.id === taskId ? { ...t, is_completed: true } : t,
    );
    setTasks(updatedTasks);

    const { error } = await supabase
      .from("tasks")
      .update({ is_completed: true })
      .eq("id", taskId);

    if (error) {
      pullList();
      return;
    }

    const allDone = updatedTasks.every((t) => t.is_completed);
    if (allDone && isCurrent) {
      onDayComplete();
    }
  };

  const handleLockGoals = async () => {
    if (isSubmitting || tasksList.length === 0) return;
    setIsSubmitting(true);

    // Optimistically lock the UI
    setTasksLocked(true);

    const unsavedTasks = tasksList.filter((t) => t.id > 1000000000000);

    if (unsavedTasks.length === 0) return;

    try {
      const payload = tasksList.map((t) => ({
        title: t.title,
        is_completed: false,
        user_id: profile?.id,
        day_id: dayId,
      }));

      // FIX: Clear local list to prevent duplication glitch
      const localBackup = [...tasksList];
      setTasks([]);

      const { error: taskError } = await supabase.from("tasks").insert(payload);
      if (taskError) {
        setTasks(localBackup);
        setTasksLocked(false);
        throw taskError;
      }

      await supabase
        .from("profiles")
        .update({ goals_locked: true })
        .eq("id", profile?.id);

      await pullList();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-black/50 flex flex-col items-center rounded-3xl border shadow-2xl text-white max-w-[400px] w-full max-h-[80vh] p-8 transition-all duration-300
          ${isLocked ? "animate-shake border-orange-400/50" : " border-white/10"}`}
      >
        <div className="text-center mb-6">
          <h2 className="text-white/30 text-xs uppercase tracking-widest">
            Day {dayId}
          </h2>
          <h1 className="text-3xl font-bold tracking-tight">
            {isEverythingDone ? "COMPLETED" : "GOALS"}
          </h1>
        </div>

        <div className="w-full flex flex-col gap-3 overflow-y-auto overflow-x-hidden px-1 custom-scrollbar mb-6">
          <AnimatePresence mode="popLayout">
            {!isLoadingData &&
              tasksList.map((task) => (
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
          {isLoadingData ? (
            <div className="text-center py-4 text-white/20 text-sm">
              Synchronizing...
            </div>
          ) : isEverythingDone ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-2"
            >
              <p className="text-orange-400 font-bold tracking-widest text-xs mb-4">
                QUEST COMPLETE
              </p>
              <button
                onClick={continueJourney}
                className="w-full py-3 bg-orange-500/20 border border-orange-500/50 text-orange-400 rounded-xl font-bold hover:bg-orange-500/30 transition-all"
              >
                Continue Journey
              </button>
            </motion.div>
          ) : (
            <>
              {isCurrent &&
                !isLocked &&
                (isTaskOpen ? (
                  <form onSubmit={handleSubmit}>
                    <input
                      autoFocus
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      placeholder="Enter task..."
                      className="bg-white/5 border border-white/20 p-3 rounded-xl w-full text-white outline-none focus:border-emerald-500"
                    />
                  </form>
                ) : (
                  <button
                    onClick={() => setTaskOpen(true)}
                    className="w-full py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                  >
                    + New Task
                  </button>
                ))}
              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="w-full py-3 text-red-500 rounded-xl font-bold hover:text-white transition-all"
                >
                  {isLocked ? "Return" : "Close"}
                </button>
                {!isLocked && isCurrent && (
                  <button
                    onClick={handleLockGoals}
                    disabled={isSubmitting}
                    className="w-full text-white/50 rounded-xl font-bold hover:text-white transition-all disabled:opacity-30"
                  >
                    {isSubmitting ? "Locking..." : "Lock Goals"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
