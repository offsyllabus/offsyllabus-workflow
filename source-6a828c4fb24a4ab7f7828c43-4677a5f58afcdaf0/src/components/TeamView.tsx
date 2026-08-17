import React from "react";
import { User, Mail, FolderTree, CheckSquare, Calendar, ExternalLink } from "lucide-react";
import { Resource, TaskItem, UpcomingItem } from "../types";
import { TEAM_MEMBERS, getCategoryBadge } from "../utils/helpers";

interface TeamViewProps {
  resources: Resource[];
  tasks: TaskItem[];
  upcoming: UpcomingItem[];
  onOpenResource: (resource: Resource) => void;
  onSelectResource: (resource: Resource) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  resources,
  tasks,
  upcoming,
  onOpenResource,
  onSelectResource,
}) => {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
            OFFSYLLABUS CORE TEAM
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Team Workspaces & Roles
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Who is handling what: active links, tasks, and deadlines assigned to each team member.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {TEAM_MEMBERS.map((member) => {
          const memberResources = resources.filter(
            (r) => r.personResponsible && r.personResponsible.toLowerCase() === member.name.toLowerCase()
          );
          const memberTasks = tasks.filter(
            (t) => t.assignee && t.assignee.toLowerCase() === member.name.toLowerCase()
          );
          const memberUpcoming = upcoming.filter(
            (u) => u.person && u.person.toLowerCase() === member.name.toLowerCase()
          );

          return (
            <div
              key={member.name}
              className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-5 space-y-4 shadow-sm"
            >
              {/* Member Profile */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 rounded-xl bg-slate-800 border border-slate-700/60">
                    {member.avatar}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">{member.name}</h3>
                    <p className="text-xs text-indigo-300 font-medium">{member.role}</p>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" /> {member.email}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono text-[11px] text-slate-400 space-y-0.5">
                  <div>{memberResources.length} Links</div>
                  <div>{memberTasks.length} Tasks</div>
                </div>
              </div>

              {/* Responsible Resources */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 flex items-center gap-1.5">
                  <FolderTree className="w-3 h-3 text-indigo-400" />
                  Assigned Resources ({memberResources.length})
                </span>
                <div className="space-y-1.5">
                  {memberResources.slice(0, 3).map((res) => {
                    const badge = getCategoryBadge(res.category);
                    return (
                      <div
                        key={res.id}
                        onClick={() => onSelectResource(res)}
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 hover:bg-slate-800/60 border border-slate-800/40 cursor-pointer transition-all text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm shrink-0">{badge.iconEmoji}</span>
                          <span className="font-medium text-slate-200 truncate">{res.name}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenResource(res);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-300"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                  {memberResources.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">No assigned resources.</span>
                  )}
                </div>
              </div>

              {/* Responsible Tasks */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 flex items-center gap-1.5">
                  <CheckSquare className="w-3 h-3 text-emerald-400" />
                  Active Tasks ({memberTasks.filter(t => t.status !== 'completed').length})
                </span>
                <div className="space-y-1">
                  {memberTasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/30 text-xs text-slate-300"
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
