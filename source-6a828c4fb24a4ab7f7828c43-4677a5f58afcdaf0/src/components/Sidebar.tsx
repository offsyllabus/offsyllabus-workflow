import React from "react";
import {
  LayoutDashboard,
  FolderTree,
  Star,
  Clock,
  Calendar,
  Layers,
  GraduationCap,
  Trophy,
  Rocket,
  Swords,
  Share2,
  Film,
  Sparkles,
  Users,
  Globe,
  Megaphone,
  PackageCheck,
  UserCheck,
  CheckSquare
} from "lucide-react";
import { ActiveNavSection } from "../types";

interface SidebarProps {
  activeSection: ActiveNavSection;
  onSelectSection: (section: ActiveNavSection) => void;
  favoritesCount: number;
  totalResourcesCount: number;
  upcomingCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  favoritesCount,
  totalResourcesCount,
  upcomingCount,
}) => {
  const mainNavItems = [
    { id: "dashboard" as ActiveNavSection, label: "Dashboard", icon: LayoutDashboard },
    { id: "resources" as ActiveNavSection, label: "All Resources", icon: FolderTree, count: totalResourcesCount },
    { id: "favorites" as ActiveNavSection, label: "Favorites", icon: Star, count: favoritesCount, starColor: "text-amber-400" },
    { id: "recently_used" as ActiveNavSection, label: "Recently Used", icon: Clock },
    { id: "upcoming" as ActiveNavSection, label: "Important Dates", icon: Calendar, count: upcomingCount },
    { id: "tasks" as ActiveNavSection, label: "Team Tasks", icon: CheckSquare },
  ];

  const workspaceCategories = [
    { id: "crm" as ActiveNavSection, label: "CRM", icon: Layers, emoji: "📊" },
    { id: "courses" as ActiveNavSection, label: "Courses", icon: GraduationCap, emoji: "🎓" },
    { id: "scholarships" as ActiveNavSection, label: "Scholarships", icon: Trophy, emoji: "🏆" },
    { id: "programs" as ActiveNavSection, label: "Programs", icon: Rocket, emoji: "🚀" },
    { id: "quests" as ActiveNavSection, label: "Quests", icon: Swords, emoji: "⚔️" },
  ];

  const growthCategories = [
    { id: "social_media" as ActiveNavSection, label: "Social Media", icon: Share2, emoji: "📱" },
    { id: "content" as ActiveNavSection, label: "Content", icon: Film, emoji: "🎬" },
    { id: "influencers" as ActiveNavSection, label: "Influencers", icon: Sparkles, emoji: "🌟" },
    { id: "leads" as ActiveNavSection, label: "Leads", icon: Users, emoji: "🎯" },
  ];

  const operationsCategories = [
    { id: "website" as ActiveNavSection, label: "Website", icon: Globe, emoji: "🌐" },
    { id: "marketing" as ActiveNavSection, label: "Marketing", icon: Megaphone, emoji: "📣" },
    { id: "suppliers" as ActiveNavSection, label: "Suppliers", icon: PackageCheck, emoji: "📦" },
    { id: "team" as ActiveNavSection, label: "Team", icon: UserCheck, emoji: "👥" },
  ];

  return (
    <aside className="w-64 bg-slate-950/95 border-r border-slate-800/80 flex flex-col h-[calc(100vh-4rem)] overflow-y-auto shrink-0 select-none">
      <div className="p-4 space-y-6">
        {/* Core Links */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </div>
          <nav className="space-y-0.5">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? "text-indigo-400"
                          : item.starColor
                          ? item.starColor
                          : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`text-[11px] px-1.5 py-0.2 rounded-md font-mono ${
                        isActive
                          ? "bg-indigo-500/30 text-indigo-200"
                          : "bg-slate-850 text-slate-400"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Academic & Core Workspaces */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Workspaces
          </div>
          <nav className="space-y-0.5">
            {workspaceCategories.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs">{item.emoji}</span>
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Growth & Content */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Growth & Outreach
          </div>
          <nav className="space-y-0.5">
            {growthCategories.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs">{item.emoji}</span>
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Operations & Platform */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Operations & Platform
          </div>
          <nav className="space-y-0.5">
            {operationsCategories.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs">{item.emoji}</span>
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Branding Note */}
      <div className="mt-auto p-4 border-t border-slate-900 text-[11px] text-slate-400 flex items-center justify-between">
        <span className="truncate">OffSyllabus Team Workspace</span>
        <span className="text-emerald-400 font-mono flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </span>
      </div>
    </aside>
  );
};
