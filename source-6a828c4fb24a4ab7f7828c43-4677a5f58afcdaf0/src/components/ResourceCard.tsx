import React, { useState } from "react";
import {
  ExternalLink,
  MoreHorizontal,
  Star,
  Pin,
  Edit2,
  Trash2,
  Copy,
  Check,
  Calendar,
  User,
  Clock,
  Sparkles
} from "lucide-react";
import { Resource } from "../types";
import { getCategoryBadge, formatRelativeTime, getDeadlineUrgency } from "../utils/helpers";

interface ResourceCardProps {
  resource: Resource;
  onOpen: (resource: Resource) => void;
  onSelect: (resource: Resource) => void;
  onToggleFavorite: (id: number) => void;
  onTogglePinned: (id: number) => void;
  onEdit: (resource: Resource) => void;
  onDelete: (id: number) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onOpen,
  onSelect,
  onToggleFavorite,
  onTogglePinned,
  onEdit,
  onDelete,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const badge = getCategoryBadge(resource.category);
  const deadlineInfo = resource.deadline ? getDeadlineUrgency(resource.deadline) : null;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(resource.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setShowMenu(false);
  };

  const handleOpenLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpen(resource);
  };

  const timeLabel = resource.lastOpenedAt 
    ? `Opened ${formatRelativeTime(resource.lastOpenedAt)}`
    : `Updated ${formatRelativeTime(resource.updatedAt || resource.createdAt)}`;

  return (
    <div
      onClick={() => onSelect(resource)}
      className="group relative flex flex-col justify-between p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-850/90 border border-slate-800 hover:border-indigo-500/40 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg hover:shadow-indigo-950/20 text-left"
    >
      <div>
        {/* Top bar: Icon, Title, and Favorite star */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl shrink-0 p-1 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center w-8 h-8">
              {badge.iconEmoji}
            </span>
            <h3 className="font-semibold text-slate-100 text-sm group-hover:text-indigo-300 transition-colors truncate">
              {resource.name}
            </h3>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(resource.id);
            }}
            title={resource.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            className={`p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 ${
              resource.isFavorite ? "text-amber-400" : "text-slate-600 hover:text-slate-400 opacity-40 group-hover:opacity-100"
            }`}
          >
            <Star className={`w-4 h-4 ${resource.isFavorite ? "fill-amber-400" : ""}`} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-400 line-clamp-2 mb-3 h-8 leading-relaxed">
          {resource.description || "No description provided."}
        </p>

        {/* Category & Project Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}>
            {resource.category}
          </span>
          {resource.project && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700/50">
              {resource.project}
            </span>
          )}
          {resource.personResponsible && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] text-slate-400 bg-slate-800/40">
              <User className="w-2.5 h-2.5 text-slate-400" />
              {resource.personResponsible}
            </span>
          )}
        </div>

        {/* Deadline Alert Pill if set */}
        {deadlineInfo && (
          <div className="mb-3">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${deadlineInfo.color}`}>
              <Calendar className="w-3 h-3" />
              <span>Deadline: {deadlineInfo.label}</span>
            </span>
          </div>
        )}
      </div>

      {/* Card Footer: Timestamp, [Open ↗] CTA & ••• Menu */}
      <div className="pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
          <Clock className="w-3 h-3" />
          {timeLabel}
        </span>

        <div className="flex items-center gap-1.5 relative">
          <button
            onClick={handleOpenLink}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-medium text-xs transition-colors hover:border-indigo-400"
            title="Open in new tab"
          >
            <span>Open</span>
            <ExternalLink className="w-3 h-3" />
          </button>

          {/* More options menu button */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                  }}
                />
                <div className="absolute right-0 bottom-7 w-44 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 z-50 text-xs animate-scale-in">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePinned(resource.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-300 hover:bg-slate-800 text-left"
                  >
                    <Pin className={`w-3.5 h-3.5 ${resource.isPinned ? "text-indigo-400" : ""}`} />
                    <span>{resource.isPinned ? "Unpin from Quick Access" : "Pin to Quick Access"}</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-300 hover:bg-slate-800 text-left"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied Link!" : "Copy Link"}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(resource);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-300 hover:bg-slate-800 text-left"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Edit Resource</span>
                  </button>

                  <div className="h-px bg-slate-800 my-1" />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(resource.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-400 hover:bg-rose-500/10 text-left"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
