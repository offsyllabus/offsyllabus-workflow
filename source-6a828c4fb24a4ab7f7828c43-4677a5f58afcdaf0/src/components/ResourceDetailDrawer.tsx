import React, { useState, useEffect } from "react";
import {
  X,
  ExternalLink,
  Edit2,
  Trash2,
  Copy,
  Check,
  Star,
  Pin,
  Calendar,
  User,
  Tag,
  Clock,
  Layers,
  History,
  Activity
} from "lucide-react";
import { Resource, ActivityItem } from "../types";
import {
  getCategoryBadge,
  formatRelativeTime,
  formatDisplayDate,
  getDeadlineUrgency
} from "../utils/helpers";
import { getResourceDetails } from "../services/api";

interface ResourceDetailDrawerProps {
  resource: Resource | null;
  onClose: () => void;
  onOpenLink: (resource: Resource) => void;
  onEdit: (resource: Resource) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onTogglePinned: (id: number) => void;
}

export const ResourceDetailDrawer: React.FC<ResourceDetailDrawerProps> = ({
  resource,
  onClose,
  onOpenLink,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePinned,
}) => {
  const [copied, setCopied] = useState(false);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    if (resource?.id) {
      setIsLoadingHistory(true);
      getResourceDetails(resource.id)
        .then((res) => {
          setActivities(res.activities || []);
        })
        .catch(() => setActivities([]))
        .finally(() => setIsLoadingHistory(false));
    }
  }, [resource?.id]);

  if (!resource) return null;

  const badge = getCategoryBadge(resource.category);
  const deadlineInfo = resource.deadline ? getDeadlineUrgency(resource.deadline) : null;

  const handleCopy = () => {
    navigator.clipboard.writeText(resource.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-scale-in">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl p-2 rounded-xl bg-slate-800 border border-slate-700/60 shrink-0">
                {badge.iconEmoji}
              </span>
              <div className="min-w-0">
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider mb-1 border ${badge.bg} ${badge.text} ${badge.border}`}>
                  {resource.category}
                </span>
                <h2 className="text-base font-bold text-white truncate">
                  {resource.name}
                </h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Primary Action Button Bar */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onOpenLink(resource)}
                className="col-span-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Open Resource</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied Link!" : "Copy Link"}</span>
              </button>

              <button
                onClick={() => onToggleFavorite(resource.id)}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                  resource.isFavorite
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-750"
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${resource.isFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
                <span>{resource.isFavorite ? "Favorited" : "Favorite"}</span>
              </button>
            </div>

            {/* Description */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                Description
              </div>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {resource.description || "No description provided for this resource."}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              {/* Category */}
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Category
                </span>
                <span className="text-slate-200 font-medium">{resource.category}</span>
              </div>

              {/* Project */}
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Project
                </span>
                <span className="text-slate-200 font-medium">
                  {resource.project || "General / Unassigned"}
                </span>
              </div>

              {/* Responsible */}
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Responsible
                </span>
                <span className="text-slate-200 font-medium flex items-center gap-1">
                  <User className="w-3 h-3 text-indigo-400" />
                  {resource.personResponsible || "Unassigned"}
                </span>
              </div>

              {/* Deadline */}
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Deadline / Date
                </span>
                {deadlineInfo ? (
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium border ${deadlineInfo.color}`}>
                    <Calendar className="w-3 h-3" />
                    {deadlineInfo.label}
                  </span>
                ) : (
                  <span className="text-slate-500 font-medium">No deadline</span>
                )}
              </div>
            </div>

            {/* URL String */}
            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Original Destination URL
              </span>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:text-indigo-300 break-all font-mono text-[11px] hover:underline"
              >
                {resource.url}
              </a>
            </div>

            {/* Tags */}
            {resource.tags && (
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/60 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5 flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  Tags
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {resource.tags.split(",").map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]"
                    >
                      #{t.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Usage Stats & History */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-indigo-400" />
                  Usage & Activity
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  Opened {resource.openedCount || 0} times
                </span>
              </div>

              <div className="text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Last Opened:</span>
                  <span className="text-slate-200 font-mono">
                    {resource.lastOpenedAt ? formatRelativeTime(resource.lastOpenedAt) : "Never"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Created:</span>
                  <span className="text-slate-200 font-mono">
                    {formatDisplayDate(resource.createdAt)}
                  </span>
                </div>
              </div>

              {/* Recent Activity Log */}
              {activities.length > 0 && (
                <div className="pt-2 border-t border-slate-800/60 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Recent Link Logs
                  </span>
                  {activities.slice(0, 4).map((act) => (
                    <div key={act.id} className="text-[11px] text-slate-400 flex items-center justify-between py-0.5">
                      <span>
                        <strong className="text-slate-300 font-medium">{act.userName}</strong> {act.details || act.action}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {formatRelativeTime(act.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Drawer Footer Actions: Edit & Delete */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onDelete(resource.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 text-xs font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Resource</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onEdit(resource);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
