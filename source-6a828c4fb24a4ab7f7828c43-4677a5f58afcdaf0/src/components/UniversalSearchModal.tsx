import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  X,
  ExternalLink,
  FolderTree,
  CheckSquare,
  Calendar,
  Sparkles,
  ArrowRight,
  User,
  Star,
  Tag
} from "lucide-react";
import { Resource, TaskItem, UpcomingItem, UniversalSearchResult } from "../types";
import { universalSearch } from "../services/api";
import { getCategoryBadge, formatRelativeTime, formatDisplayDate } from "../utils/helpers";

interface UniversalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResource: (resource: Resource) => void;
  onOpenResourceLink: (resource: Resource) => void;
}

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResource,
  onOpenResourceLink,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UniversalSearchResult>({
    query: "",
    resources: [],
    tasks: [],
    upcoming: [],
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      performSearch(query);
    }
  }, [isOpen]);

  const performSearch = async (q: string) => {
    setIsLoading(true);
    try {
      const res = await universalSearch(q);
      setResults(res);
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    performSearch(val);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-20 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div
        className="fixed inset-0"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden z-10 animate-scale-in">
        {/* Search Header Input */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/90">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search resources, links, tasks, scholarships, content, team..."
            value={query}
            onChange={handleChange}
            className="flex-1 bg-transparent border-none text-white text-base placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                performSearch("");
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex px-2 py-0.5 text-[11px] font-mono font-medium text-slate-400 bg-slate-800 border border-slate-700/60 rounded">
            ESC
          </kbd>
        </div>

        {/* Search Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
          {/* Quick Suggestions / Zero State */}
          {!query && (
            <div className="text-xs text-slate-400 px-2 py-1">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-2">
                Suggested Searches
              </span>
              <div className="flex flex-wrap gap-2">
                {["Scholarship", "Course", "CRM", "Content Calendar", "Google Drive", "Abhishek", "Sneha"].map((sug) => (
                  <button
                    key={sug}
                    onClick={() => {
                      setQuery(sug);
                      performSearch(sug);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs transition-colors"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section: RESOURCES */}
          {results.resources.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <FolderTree className="w-3.5 h-3.5 text-indigo-400" />
                  Resources & Bookmarks ({results.resources.length})
                </span>
              </div>
              <div className="space-y-1">
                {results.resources.map((res) => {
                  const badge = getCategoryBadge(res.category);
                  return (
                    <div
                      key={res.id}
                      onClick={() => {
                        onSelectResource(res);
                        onClose();
                      }}
                      className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 hover:bg-slate-800/80 border border-transparent hover:border-slate-700/80 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-base p-1 rounded bg-slate-800 shrink-0">
                          {badge.iconEmoji}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-slate-200 group-hover:text-indigo-300 truncate">
                              {res.name}
                            </span>
                            {res.isFavorite && (
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">
                            {res.category} · {res.project || "General"} {res.personResponsible ? `· ${res.personResponsible}` : ""}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenResourceLink(res);
                          onClose();
                        }}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-colors shrink-0 ml-2"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section: TASKS */}
          {results.tasks.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                Tasks ({results.tasks.length})
              </div>
              <div className="space-y-1">
                {results.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/40 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${task.status === "completed" ? "bg-emerald-400" : "bg-amber-400"}`} />
                      <span className={`text-slate-200 truncate ${task.status === "completed" ? "line-through text-slate-400" : ""}`}>
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                        {task.category}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <User className="w-2.5 h-2.5" />
                        {task.assignee}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: UPCOMING DATES & SCHOLARSHIPS */}
          {results.upcoming.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                Upcoming & Deadlines ({results.upcoming.length})
              </div>
              <div className="space-y-1">
                {results.upcoming.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/40 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-slate-200 block truncate">
                        {item.title}
                      </span>
                      <p className="text-[11px] text-slate-400 truncate">
                        {item.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-2 font-mono text-[11px] text-amber-300">
                      {formatDisplayDate(item.date)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results state */}
          {query && results.total === 0 && !isLoading && (
            <div className="text-center py-8 text-slate-400 text-xs">
              <p>No results found for "{query}".</p>
              <p className="mt-1 text-slate-400">Try searching for keywords like "scholarship", "course", or a person's name.</p>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Search matches name, description, tags, project, category, and person</span>
          <span className="font-mono">{results.total} total items</span>
        </div>
      </div>
    </div>
  );
};
