import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Link,
  Sparkles,
  Calendar,
  User,
  Tag,
  Star,
  Pin,
  FileText,
  FolderPlus
} from "lucide-react";
import { Resource } from "../types";
import {
  STANDARD_CATEGORIES,
  TEAM_MEMBERS,
  PROJECTS_LIST,
  autoDetectCategoryFromUrl
} from "../utils/helpers";

interface AddResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Resource>) => Promise<void>;
  editingResource?: Resource | null;
  customCategories?: string[];
  currentUser?: string;
}

export const AddResourceModal: React.FC<AddResourceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingResource,
  customCategories = [],
  currentUser = "Abhishek",
}) => {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("Google Sheets");
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [isAddingCustomCategory, setIsAddingCustomCategory] = useState(false);
  const [description, setDescription] = useState("");
  const [personResponsible, setPersonResponsible] = useState(currentUser);
  const [project, setProject] = useState("Scholarships");
  const [customProjectInput, setCustomProjectInput] = useState("");
  const [deadline, setDeadline] = useState("");
  const [tags, setTags] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingResource) {
      setName(editingResource.name || "");
      setUrl(editingResource.url || "");
      setCategory(editingResource.category || "Other");
      setDescription(editingResource.description || "");
      setPersonResponsible(editingResource.personResponsible || currentUser);
      setProject(editingResource.project || "");
      setDeadline(editingResource.deadline || "");
      setTags(editingResource.tags || "");
      setIsFavorite(Boolean(editingResource.isFavorite));
      setIsPinned(Boolean(editingResource.isPinned));
    } else {
      setName("");
      setUrl("");
      setCategory("Google Sheets");
      setDescription("");
      setPersonResponsible(currentUser);
      setProject("Scholarships");
      setDeadline("");
      setTags("");
      setIsFavorite(false);
      setIsPinned(false);
    }
    setError(null);
    setIsAddingCustomCategory(false);
  }, [editingResource, isOpen, currentUser]);

  if (!isOpen) return null;

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUrl(val);
    // Auto-detect category if creating new resource and user hasn't explicitly customized yet
    if (!editingResource && val.length > 8) {
      const detected = autoDetectCategoryFromUrl(val);
      if (detected !== "Other") {
        setCategory(detected);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Resource Name is required.");
      return;
    }

    if (!url.trim()) {
      setError("Resource URL is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const finalCategory = isAddingCustomCategory && customCategoryInput.trim()
        ? customCategoryInput.trim()
        : category;

      const finalProject = customProjectInput.trim() ? customProjectInput.trim() : project;

      await onSave({
        name: name.trim(),
        url: url.trim(),
        category: finalCategory,
        description: description.trim(),
        personResponsible: personResponsible.trim(),
        project: finalProject.trim(),
        deadline: deadline.trim(),
        tags: tags.trim(),
        isFavorite,
        isPinned,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save resource");
    } finally {
      setIsSubmitting(false);
    }
  };

  const allCategoryOptions = Array.from(new Set([...STANDARD_CATEGORIES, ...customCategories]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden my-8 animate-scale-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className="p-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Plus className="w-4 h-4" />
              </span>
              {editingResource ? "Edit Resource" : "Add New Resource"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Save any link or document to the OffSyllabus team hub.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Resource Name * */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Resource Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Scholarship Database, Course Curriculum, CRM Dashboard"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white text-sm outline-none transition-all placeholder:text-slate-600"
            />
          </div>

          {/* URL * */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              URL <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Link className="w-4 h-4" />
              </div>
              <input
                type="url"
                required
                placeholder="https://docs.google.com/... or any web link"
                value={url}
                onChange={handleUrlChange}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white text-sm outline-none transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Category & Project Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Category
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddingCustomCategory(!isAddingCustomCategory)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  {isAddingCustomCategory ? "Choose from list" : "+ Custom"}
                </button>
              </div>

              {isAddingCustomCategory ? (
                <input
                  type="text"
                  placeholder="Enter custom category name"
                  value={customCategoryInput}
                  onChange={(e) => setCustomCategoryInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none"
                />
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none"
                >
                  {allCategoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Project */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Project
              </label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none"
              >
                <option value="">None / General</option>
                {PROJECTS_LIST.map((proj) => (
                  <option key={proj} value={proj}>
                    {proj}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Main scholarship research and tracking sheet..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 resize-none"
            />
          </div>

          {/* Person Responsible & Deadline Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Person Responsible */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Person Responsible
              </label>
              <select
                value={personResponsible}
                onChange={(e) => setPersonResponsible(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.avatar} {m.name} ({m.role.split("&")[0].trim()})
                  </option>
                ))}
              </select>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Important Date / Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. scholarship, database, google sheet"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs outline-none placeholder:text-slate-600"
            />
          </div>

          {/* Checkbox Toggles: Favorite ⭐ & Pin to Quick Access 📌 */}
          <div className="pt-2 flex items-center gap-6 text-xs text-slate-300 border-t border-slate-800/80">
            <label className="flex items-center gap-2 cursor-pointer hover:text-white">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                Add to Favorites
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer hover:text-white">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="flex items-center gap-1">
                <Pin className="w-3.5 h-3.5 text-indigo-400" />
                Pin to Dashboard Quick Access
              </span>
            </label>
          </div>

          {/* Footer CTAs */}
          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : editingResource ? "Update Resource" : "Save Resource"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
