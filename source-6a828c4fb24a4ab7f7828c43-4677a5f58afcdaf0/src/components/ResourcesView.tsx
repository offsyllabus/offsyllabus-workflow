import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Filter,
  Grid,
  List,
  Star,
  Sparkles,
  ArrowUpDown,
  User,
  FolderTree,
  X,
  ExternalLink
} from "lucide-react";
import { Resource } from "../types";
import { ResourceCard } from "./ResourceCard";
import {
  STANDARD_CATEGORIES,
  TEAM_MEMBERS,
  PROJECTS_LIST,
  getCategoryBadge,
  formatRelativeTime
} from "../utils/helpers";

interface ResourcesViewProps {
  resources: Resource[];
  onOpenResource: (resource: Resource) => void;
  onSelectResource: (resource: Resource) => void;
  onToggleFavorite: (id: number) => void;
  onTogglePinned: (id: number) => void;
  onEditResource: (resource: Resource) => void;
  onDeleteResource: (id: number) => void;
  onOpenAddModal: () => void;
  initialCategory?: string;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  resources,
  onOpenResource,
  onSelectResource,
  onToggleFavorite,
  onTogglePinned,
  onEditResource,
  onDeleteResource,
  onOpenAddModal,
  initialCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "all");
  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedPerson, setSelectedPerson] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"recently_used" | "recently_added" | "name_asc" | "deadline">("recently_used");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filtered and sorted resources
  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      // Search term
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          (res.name && res.name.toLowerCase().includes(q)) ||
          (res.description && res.description.toLowerCase().includes(q)) ||
          (res.category && res.category.toLowerCase().includes(q)) ||
          (res.project && res.project.toLowerCase().includes(q)) ||
          (res.tags && res.tags.toLowerCase().includes(q)) ||
          (res.personResponsible && res.personResponsible.toLowerCase().includes(q)) ||
          (res.url && res.url.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // Category filter
      if (selectedCategory !== "all") {
        if (res.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // Project filter
      if (selectedProject !== "all") {
        if (!res.project || res.project.toLowerCase() !== selectedProject.toLowerCase()) {
          return false;
        }
      }

      // Person filter
      if (selectedPerson !== "all") {
        if (!res.personResponsible || res.personResponsible.toLowerCase() !== selectedPerson.toLowerCase()) {
          return false;
        }
      }

      // Favorites only
      if (favoritesOnly && !res.isFavorite) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "recently_used") {
        const timeA = a.lastOpenedAt ? new Date(a.lastOpenedAt).getTime() : 0;
        const timeB = b.lastOpenedAt ? new Date(b.lastOpenedAt).getTime() : 0;
        if (timeB !== timeA) return timeB - timeA;
        return (b.openedCount || 0) - (a.openedCount || 0);
      }
      if (sortBy === "recently_added") {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      }
      if (sortBy === "name_asc") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "deadline") {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      }
      return 0;
    });
  }, [resources, searchQuery, selectedCategory, selectedProject, selectedPerson, favoritesOnly, sortBy]);

  // Extract all existing unique categories
  const categoriesList = useMemo(() => {
    const list = Array.from(new Set([...STANDARD_CATEGORIES, ...resources.map((r) => r.category)]));
    return list.filter(Boolean);
  }, [resources]);

  const activeFiltersCount = (selectedCategory !== "all" ? 1 : 0) +
    (selectedProject !== "all" ? 1 : 0) +
    (selectedPerson !== "all" ? 1 : 0) +
    (favoritesOnly ? 1 : 0);

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSelectedProject("all");
    setSelectedPerson("all");
    setFavoritesOnly(false);
    setSearchQuery("");
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* ──────────────────────────────
          HEADER (Section 1)
      ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
              RESOURCE HUB
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {filteredResources.length} of {resources.length} Links
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            All Resources
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 italic">
            “Store and find every important OffSyllabus link in one place.”
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Resource</span>
        </button>
      </div>

      {/* ──────────────────────────────
          LARGE SEARCH BAR (Section 1)
      ────────────────────────────── */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5 text-indigo-400" />
        </div>
        <input
          type="text"
          placeholder="Search resources, links, documents, courses, campaigns..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white text-sm outline-none transition-all placeholder:text-slate-500 shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ──────────────────────────────
          SIMPLE FILTERS TOOLBAR (Section 11)
      ────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium outline-none hover:border-slate-700"
          >
            <option value="all">All Categories</option>
            {categoriesList.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Project dropdown */}
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium outline-none hover:border-slate-700"
          >
            <option value="all">All Projects</option>
            {PROJECTS_LIST.map((proj) => (
              <option key={proj} value={proj}>
                {proj}
              </option>
            ))}
          </select>

          {/* Person dropdown */}
          <select
            value={selectedPerson}
            onChange={(e) => setSelectedPerson(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium outline-none hover:border-slate-700"
          >
            <option value="all">All People</option>
            {TEAM_MEMBERS.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>

          {/* Favorites filter toggle */}
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
              favoritesOnly
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300 font-semibold"
                : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} />
            <span>Favorites</span>
          </button>

          {/* Reset Filters button if active */}
          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="text-[11px] text-slate-400 hover:text-indigo-400 underline ml-1"
            >
              Reset Filters ({activeFiltersCount})
            </button>
          )}
        </div>

        {/* Right side: Sort & View Toggle */}
        <div className="flex items-center gap-2">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-slate-200 text-xs font-medium outline-none cursor-pointer"
            >
              <option value="recently_used">Recently Used</option>
              <option value="recently_added">Recently Added</option>
              <option value="name_asc">A–Z</option>
              <option value="deadline">Deadline</option>
            </select>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === "grid" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300"}`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === "list" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300"}`}
              title="Dense List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────
          RESOURCE CARDS & LIST VIEW (Section 4)
      ────────────────────────────── */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredResources.map((res) => (
            <ResourceCard
              key={res.id}
              resource={res}
              onOpen={onOpenResource}
              onSelect={onSelectResource}
              onToggleFavorite={onToggleFavorite}
              onTogglePinned={onTogglePinned}
              onEdit={onEditResource}
              onDelete={onDeleteResource}
            />
          ))}
        </div>
      ) : (
        /* Dense Table / List View */
        <div className="overflow-hidden rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Resource Name</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Project</th>
                <th className="px-3 py-3">Responsible</th>
                <th className="px-3 py-3">Deadline</th>
                <th className="px-3 py-3">Last Opened</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredResources.map((res) => {
                const badge = getCategoryBadge(res.category);
                return (
                  <tr
                    key={res.id}
                    onClick={() => onSelectResource(res)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base">{badge.iconEmoji}</span>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 group-hover:text-indigo-300 truncate">
                            {res.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate max-w-xs">
                            {res.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}>
                        {res.category}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-400 font-medium">
                      {res.project || "—"}
                    </td>
                    <td className="px-3 py-3 text-slate-300">
                      {res.personResponsible ? (
                        <span className="flex items-center gap-1 text-[11px]">
                          <User className="w-3 h-3 text-indigo-400" />
                          {res.personResponsible}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-amber-300">
                      {res.deadline || "—"}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-400">
                      {formatRelativeTime(res.lastOpenedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenResource(res);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium transition-colors"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Zero State */}
      {filteredResources.length === 0 && (
        <div className="text-center py-16 px-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-3">
          <FolderTree className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-200">
            No resources match your filters
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search terms or clearing the selected category and person filters.
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
            >
              Clear Filters
            </button>
            <button
              onClick={onOpenAddModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all"
            >
              + Add New Resource
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
