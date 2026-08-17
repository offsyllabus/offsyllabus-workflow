import React, { useState } from "react";
import {
  CheckSquare,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  User,
  Flame,
  Trash2,
  AlertCircle
} from "lucide-react";
import { TaskItem, Resource } from "../types";
import { TEAM_MEMBERS, PROJECTS_LIST } from "../utils/helpers";

interface TeamTasksViewProps {
  tasks: TaskItem[];
  resources: Resource[];
  onAddTask: (task: Partial<TaskItem>) => Promise<void>;
  onUpdateTask: (id: number, task: Partial<TaskItem>) => Promise<void>;
  onDeleteTask: (id: number) => Promise<void>;
}

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({
  tasks,
  resources,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Scholarships");
  const [priority, setPriority] = useState<TaskItem["priority"]>("medium");
  const [assignee, setAssignee] = useState("Abhishek");
  const [dueDate, setDueDate] = useState("");
  const [filterAssignee, setFilterAssignee] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "todo" | "completed">("all");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onAddTask({
      title: title.trim(),
      category,
      priority,
      assignee,
      dueDate,
      status: "todo",
    });
    setTitle("");
    setDueDate("");
    setShowAddForm(false);
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterAssignee !== "all" && t.assignee.toLowerCase() !== filterAssignee.toLowerCase()) return false;
    if (filterStatus === "todo" && t.status === "completed") return false;
    if (filterStatus === "completed" && t.status !== "completed") return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
              TEAM ACTION ITEMS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Team Tasks & Focus
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage todos connected to scholarship outreach, course syllabus, marketing launches & operations.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Task</span>
        </button>
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-scale-in">
          <h3 className="text-sm font-bold text-white">Create New Team Task</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Task Title (e.g. Add 30 scholarships to database)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none focus:border-indigo-500"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            >
              {PROJECTS_LIST.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.name} value={m.name}>{m.avatar} {m.name}</option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e: any) => setPriority(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Task Filters */}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
        <select
          value={filterAssignee}
          onChange={(e) => setFilterAssignee(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium outline-none"
        >
          <option value="all">All Assignees</option>
          {TEAM_MEMBERS.map((m) => (
            <option key={m.name} value={m.name}>{m.name}</option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e: any) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="todo">Pending Only</option>
          <option value="completed">Completed Only</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTasks.map((task) => {
          const isDone = task.status === "completed";
          return (
            <div
              key={task.id}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all text-xs ${
                isDone
                  ? "bg-slate-950/30 border-slate-800/40 opacity-70"
                  : "bg-slate-900/70 border-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onUpdateTask(task.id, { status: isDone ? "todo" : "completed" })}
                  className="text-slate-400 hover:text-emerald-400 transition-colors shrink-0"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-500" />
                  )}
                </button>
                <div className="min-w-0">
                  <span className={`font-medium block truncate ${isDone ? "line-through text-slate-400" : "text-slate-200"}`}>
                    {task.title}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                    <span>{task.category}</span>
                    {task.dueDate && <span>· Due {task.dueDate}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 ml-3">
                {task.priority === "urgent" && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                    <Flame className="w-3 h-3" /> Urgent
                  </span>
                )}
                <span className="text-[11px] text-slate-300 flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded-md">
                  <User className="w-3 h-3 text-indigo-400" />
                  {task.assignee}
                </span>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
