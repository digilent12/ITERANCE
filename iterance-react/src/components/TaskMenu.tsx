// Inside your Test.jsx
import TaskBox from "../components/taskBox";
export default function TaskMenu({ dayId, isCurrent, onClose }) {
  const newTask = () => {};

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/10 backdrop-blur-md ">
      <div className="bg-black/80 p-10 flex flex-col rounded-2xl border-2 border-white/15 ring-2 ring-white/10 text-white max-w-[400x] h-auto overflow-y-auto px-6 mx-4">
        <h2>Content for Day {dayId}</h2>
        <h1>TASKS</h1>
        <div className="">
          <TaskBox />
          <TaskBox />
          <TaskBox />
          <TaskBox />
        </div>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-red-500 rounded transition-all duration-300 ease-in-out hover:scale-110 "
        >
          Close
        </button>
        {isCurrent ? (
          <button
            onClick={newTask}
            className="mt-2 px-2 py-2 bg-black rounded transition-all duration-300 ease-in-out hover:scale-110 "
          >
            {" "}
            Add Task
          </button>
        ) : (
          ""
        )}
      </div>
    </div>
  );
}
