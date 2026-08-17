import React, { useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Plus,
  ExternalLink,
  Calendar,
  Clock,
  Pin,
  Star,
  Activity,
  ArrowRight,
  TrendingUp,
  FolderTree,
  CheckSquare,
  Flame,
  User
} from "lucide-react";
import { Resource, TaskItem, UpcomingItem, ActivityItem } from "../types";
import {
  getCategoryBadge,
  formatRelativeTime,
  formatDisplayDate,
  getDeadlineUrgency,
  TEAM_MEMBERS
} from "../utils/helpers";

interface DashboardViewProps {
  currentUser: string;
  resources: Resource[];
  tasks: TaskItem[];
  upcoming: UpcomingItem[];
  activities: ActivityItem[];
  onOpenResource: (resource: Resource) => void;
  onSelectResource: (resource: Resource) => void;
  onToggleTask: (taskId: number, newStatus: "todo" | "in_progress" | "completed") => void;
  onOpenAddResource: () => void;
  onNavigateToSection: (section: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  resources,
  tasks,
  upcoming,
  activities,
  onOpenResource,
  onSelectResource,
  onToggleTask,
  onOpenAddResource,
  onNavigateToSection,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAddingTask, setIsAddingTask] = useState(false);

  // Quick Access resources (pinned or high-frequency)
  const quickAccessResources = resources.filter((r) => r.isPinned);
  const fallbackQuickAccess = quickAccessResources.length > 0
    ? quickAccessResources
    : resources.slice(0, 6);

  // Recently used resources (sorted by lastOpenedAt descending)
  const recentlyUsedResources = resources
    .filter((r) => r.lastOpenedAt)
    .sort((a, b) => new Date(b.lastOpenedAt!).getTime() - new Date(a.lastOpenedAt!).getTime())
    .slice(0, 6);

  // Favorites
  const favoriteResources = resources.filter((r) => r.isFavorite);

  // Filter tasks that need attention (not completed)
  const pendingTasks = tasks.filter((t) => t.status !== "completed");
  const completedTasksCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* ──────────────────────────────
          HEADER / GREETING
      ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
              OFFSYLLABUS COMMAND CENTER
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Good morning, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-200">{currentUser}</span>.
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            All your team bookmarks, deadlines, courses, and tasks in one synchronized place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateToSection("resources")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium transition-colors"
          >
            <FolderTree className="w-4 h-4 text-indigo-400" />
            <span>Browse All ({resources.length})</span>
          </button>
          <button
            onClick={onOpenAddResource}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Resource</span>
          </button>
        </div>
      </div>

      {/* ──────────────────────────────
          ⭐ FAVORITES (Section 5)
      ────────────────────────────── */}
      {favoriteResources.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-amber-400 text-sm">⭐</span>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Favorites
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                {favoriteResources.length}
              </span>
            </div>
            <button
              onClick={() => onNavigateToSection("favorites")}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              <span>View all favorites</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {favoriteResources.slice(0, 6).map((fav) => {
              const badge = getCategoryBadge(fav.category);
              return (
                <button
                  key={fav.id}
                  onClick={() => onOpenResource(fav)}
                  className="group flex flex-col justify-between p-3 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-left transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-1 mb-2">
                    <span className="text-lg p-1 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center w-7 h-7 shrink-0">
                      {badge.iconEmoji}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-amber-400 transition-colors shrink-0" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-slate-100 group-hover:text-amber-300 truncate">
                      {fav.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      {fav.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ──────────────────────────────
          GRID ROW 1: TODAY'S WORK & UPCOMING DATES
      ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* TODAY'S WORK (Section 13) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckSquare className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Today's Work
                </h2>
                <p className="text-[11px] text-slate-400">
                  Tasks and action items that need attention
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-emerald-400">{completedTasksCount} done</span>
              <span>/</span>
              <span>{tasks.length} total</span>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-2 flex-1">
            {pendingTasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 hover:bg-slate-800/50 border border-slate-800/60 hover:border-slate-700 transition-all text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleTask(task.id, "completed")}
                    className="text-slate-500 hover:text-emerald-400 transition-colors shrink-0"
                    title="Mark as completed"
                  >
                    <Circle className="w-4 h-4" />
                  </button>
                  <span className="text-slate-200 truncate group-hover:text-white">
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  {task.priority === "urgent" && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-0.5">
                      <Flame className="w-2.5 h-2.5" /> Urgent
                    </span>
                  )}
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                    {task.category}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                    <User className="w-2.5 h-2.5" />
                    {task.assignee}
                  </span>
                </div>
              </div>
            ))}

            {pendingTasks.length === 0 && (
              <div className="text-center py-6 text-slate-400 text-xs">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
                <span>All caught up! No pending tasks for today.</span>
              </div>
            )}
          </div>
        </div>

        {/* UPCOMING (Section 9) */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Calendar className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Upcoming
                </h2>
                <p className="text-[11px] text-slate-400">
                  Important dates, scholarships & deadlines
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToSection("upcoming")}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              All dates
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {upcoming.slice(0, 4).map((item) => {
              const urgency = getDeadlineUrgency(item.date);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.linkUrl) window.open(item.linkUrl, "_blank");
                  }}
                  className="group flex items-start justify-between p-2.5 rounded-xl bg-slate-950/40 hover:bg-slate-800/50 border border-slate-800/60 hover:border-amber-500/30 transition-all cursor-pointer text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                        {item.title}
                      </span>
                      {item.linkUrl && (
                        <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-amber-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${urgency.color}`}>
                      {urgency.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ──────────────────────────────
          QUICK ACCESS (Section 10)
      ────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Pin className="w-3.5 h-3.5" />
            </span>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Quick Access
              </h2>
            </div>
          </div>
          <span className="text-xs text-slate-400">
            One-click access to everyday team destinations
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {fallbackQuickAccess.map((item) => {
            const badge = getCategoryBadge(item.category);
            return (
              <button
                key={item.id}
                onClick={() => onOpenResource(item)}
                className="group flex items-center gap-3 p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-left transition-all hover:scale-[1.02] shadow-sm"
              >
                <span className="text-xl p-1.5 rounded-lg bg-slate-800 border border-slate-700/60 shrink-0 flex items-center justify-center w-8 h-8">
                  {badge.iconEmoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-xs text-slate-100 group-hover:text-indigo-300 truncate">
                    {item.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 block truncate">
                    {item.category}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ──────────────────────────────
          GRID ROW 2: RECENT ACTIVITY & RECENTLY USED
      ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* RECENT ACTIVITY (Section 13) */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Activity className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Recent Activity
                </h2>
                <p className="text-[11px] text-slate-400">
                  What the team recently added, changed, or accessed
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 flex-1">
            {activities.slice(0, 5).map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-800/40 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                  <span className="text-slate-300 truncate">
                    <strong className="text-white font-medium">{act.userName}</strong> {act.details || act.action} —{" "}
                    <span className="text-indigo-300">{act.resourceName}</span>
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                  {formatRelativeTime(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RECENTLY USED (Section 6 & 13) */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Recently Used
                </h2>
                <p className="text-[11px] text-slate-400">
                  Resources recently opened by your team
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToSection("recently_used")}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View history
            </button>
          </div>

          <div className="space-y-2 flex-1">
            {recentlyUsedResources.map((res) => {
              const badge = getCategoryBadge(res.category);
              return (
                <div
                  key={res.id}
                  onClick={() => onOpenResource(res)}
                  className="group flex items-center justify-between p-2 rounded-xl bg-slate-950/40 hover:bg-slate-800/50 border border-slate-800/40 hover:border-indigo-500/30 transition-all cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm shrink-0">{badge.iconEmoji}</span>
                    <span className="font-medium text-slate-200 group-hover:text-indigo-300 truncate">
                      {res.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-[10px] font-mono text-slate-400">
                      {formatRelativeTime(res.lastOpenedAt)}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-indigo-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
