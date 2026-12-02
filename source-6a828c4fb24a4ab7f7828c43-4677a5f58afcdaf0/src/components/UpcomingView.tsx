import React, { useState } from "react";
import { isHttpUrl } from "../utils/workspace";
import {
  Calendar as CalendarIcon,
  Plus,
  ExternalLink,
  Clock,
  User,
  Sparkles,
  Trophy,
  GraduationCap,
  Swords,
  Film,
  Globe,
  Layers,
  CheckCircle2
} from "lucide-react";
import { UpcomingItem, Resource } from "../types";
import { formatDisplayDate, getDeadlineUrgency } from "../utils/helpers";

interface UpcomingViewProps {
  upcoming: UpcomingItem[];
  resources: Resource[];
  onAddUpcoming: (item: Partial<UpcomingItem>) => Promise<void>;
  onOpenResource: (resource: Resource) => void;
}

export const UpcomingView: React.FC<UpcomingViewProps> = ({
  upcoming,
  resources,
  onAddUpcoming,
  onOpenResource,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<UpcomingItem["type"]>("scholarship");
  const [person, setPerson] = useState("Abhishek");
  const [linkUrl, setLinkUrl] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;
    if (saving) return;
    setSaving(true); setError("");
    try { await onAddUpcoming({
      title: title.trim(),
      date,
      type,
      person,
      linkUrl: linkUrl.trim(),
      description: description.trim(),
    });
    setTitle("");
    setDate("");
    setDescription("");
    setShowAddForm(false);
    setLinkUrl("");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save milestone"); }
    finally { setSaving(false); }
  };

  const getTypeIcon = (t: string) => {
    switch (t) {
      case "scholarship": return <Trophy className="w-4 h-4 text-teal-400" />;
      case "course": return <GraduationCap className="w-4 h-4 text-indigo-400" />;
      case "quest": return <Swords className="w-4 h-4 text-violet-400" />;
      case "content": return <Film className="w-4 h-4 text-rose-400" />;
      case "website": return <Globe className="w-4 h-4 text-emerald-400" />;
      case "crm": return <Layers className="w-4 h-4 text-sky-400" />;
      default: return <CalendarIcon className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
              IMPORTANT DATES & DEADLINES
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Upcoming Milestones
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Scholarship application deadlines, course rollouts, quests, campaigns & website milestones.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-amber-600/25 transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Important Date</span>
        </button>
      </div>

      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {/* Add Date Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-scale-in">
          <h3 className="text-sm font-bold text-white">Add New Date / Deadline</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Event Title (e.g. STEM Grant Deadline)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none focus:border-indigo-500"
            />
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none focus:border-indigo-500"
            />
            <select
              value={type}
              onChange={(e: any) => setType(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            >
              <option value="scholarship">Scholarship Deadline</option>
              <option value="course">Course Deadline</option>
              <option value="quest">Quest Milestone</option>
              <option value="content">Content Launch</option>
              <option value="marketing">Marketing Campaign</option>
              <option value="website">Website Release</option>
              <option value="crm">CRM Follow-up</option>
              <option value="resource">Resource Milestone</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="url"
              placeholder="Related URL (optional)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs outline-none"
            />
            <input
              type="text"
              placeholder="Short Description or notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* Timeline List */}
      <div className="space-y-3">
        {upcoming.map((item) => {
          const urgency = getDeadlineUrgency(item.date);
          return (
            <div
              key={item.id}
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-amber-500/40 transition-all gap-3"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/60 shrink-0">
                  {getTypeIcon(item.type)}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-slate-100 group-hover:text-amber-300 transition-colors">
                      {item.title}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {item.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {item.description || "No additional description."}
                  </p>
                  {item.person && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                      <User className="w-3 h-3 text-indigo-400" />
                      Lead: {item.person}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-medium border ${urgency.color}`}>
                    {urgency.label}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                    {formatDisplayDate(item.date)}
                  </div>
                </div>

                {isHttpUrl(item.linkUrl) && (
                  <button
                    onClick={() => window.open(item.linkUrl, "_blank", "noopener,noreferrer")}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                    title="Open related link"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
