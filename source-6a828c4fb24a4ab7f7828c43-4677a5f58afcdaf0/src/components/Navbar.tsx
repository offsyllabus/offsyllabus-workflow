import React from "react";
import { Search, Plus, Sparkles, User, Database, RefreshCw, Command } from "lucide-react";
import { TEAM_MEMBERS } from "../utils/helpers";

interface NavbarProps {
  currentUser: string;
  onSelectUser: (name: string) => void;
  onOpenAddModal: () => void;
  onOpenSearchModal: () => void;
  onReseed: () => void;
  isReseeding?: boolean;
  totalResourcesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onSelectUser,
  onOpenAddModal,
  onOpenSearchModal,
  onReseed,
  isReseeding,
  totalResourcesCount,
}) => {
  const currentMember = TEAM_MEMBERS.find((m) => m.name === currentUser) || TEAM_MEMBERS[0];

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Brand Identity / Section Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold text-sm">
            OS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-white text-base">OFFSYLLABUS</span>
              <span className="text-[10px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                Hub
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Central Resource & Workspace Manager
            </p>
          </div>
        </div>
      </div>

      {/* Center: Universal Search Bar Trigger */}
      <div className="flex-1 max-w-xl mx-4 sm:mx-8">
        <button
          onClick={onOpenSearchModal}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-400 text-sm transition-all group shadow-inner"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors shrink-0" />
            <span className="truncate group-hover:text-slate-300">
              Search resources, links, documents, courses, campaigns...
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-400 bg-slate-800/90 border border-slate-700/60 rounded-md">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </button>
      </div>

      {/* Right: Actions & User Context */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Reset / Reseed Demo Data Button */}
        <button
          onClick={onReseed}
          disabled={isReseeding}
          title="Reset / Pre-seed OffSyllabus Data"
          className="p-2 text-slate-400 hover:text-indigo-300 hover:bg-slate-850 rounded-lg border border-transparent hover:border-slate-800 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isReseeding ? "animate-spin text-indigo-400" : ""}`} />
        </button>

        {/* User Switcher Dropdown */}
        <div className="relative group">
          <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-sm text-slate-200 transition-all">
            <span className="text-base">{currentMember.avatar}</span>
            <span className="font-medium hidden md:inline text-xs">{currentMember.name}</span>
          </button>

          <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1.5 hidden group-hover:block z-50 animate-scale-in">
            <div className="px-3 py-1.5 border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
              Switch Team Member
            </div>
            {TEAM_MEMBERS.map((member) => (
              <button
                key={member.name}
                onClick={() => onSelectUser(member.name)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-slate-800/80 transition-colors ${
                  currentUser === member.name ? "bg-indigo-500/10 text-indigo-300 font-medium" : "text-slate-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{member.avatar}</span>
                  <div>
                    <div className="font-medium text-slate-200">{member.name}</div>
                    <div className="text-[10px] text-slate-400">{member.role}</div>
                  </div>
                </div>
                {currentUser === member.name && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Primary CTA: + Add Resource */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Resource</span>
        </button>
      </div>
    </header>
  );
};
