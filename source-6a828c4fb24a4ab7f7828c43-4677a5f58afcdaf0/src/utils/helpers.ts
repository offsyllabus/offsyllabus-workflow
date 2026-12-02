export const STANDARD_CATEGORIES = [
  "Google Sheets",
  "Google Docs",
  "Google Drive",
  "Google Forms",
  "Courses",
  "Scholarships",
  "Programs",
  "Quests",
  "Social Media",
  "Content",
  "Influencers",
  "CRM",
  "Website",
  "Marketing",
  "Suppliers",
  "Other"
];

export const TEAM_MEMBERS = [
  { name: "Abhishek", role: "Founder & Product Lead", avatar: "👨‍💻", email: "abhishek@offsyllabus.org" },
  { name: "Priya", role: "Curriculum & Mentor Lead", avatar: "👩‍🏫", email: "priya@offsyllabus.org" },
  { name: "Sneha", role: "Content & Growth Lead", avatar: "📱", email: "sneha@offsyllabus.org" },
  { name: "Rohan", role: "Operations & Quests Lead", avatar: "🚀", email: "rohan@offsyllabus.org" },
  { name: "Dev", role: "Engineering & Systems", avatar: "⚡", email: "dev@offsyllabus.org" },
];

export const PROJECTS_LIST = [
  "Scholarships",
  "Courses",
  "Quests",
  "Social Media",
  "Marketing",
  "Admissions",
  "Website",
  "Operations",
  "Company Master",
  "Influencers",
  "Programs"
];

export function autoDetectCategoryFromUrl(url: string): string {
  const clean = url.toLowerCase().trim();
  if (clean.includes("docs.google.com/spreadsheets") || clean.includes("sheets.google.com")) return "Google Sheets";
  if (clean.includes("docs.google.com/document")) return "Google Docs";
  if (clean.includes("drive.google.com")) return "Google Drive";
  if (clean.includes("docs.google.com/forms") || clean.includes("forms.google.com") || clean.includes("forms.gle")) return "Google Forms";
  if (clean.includes("hubspot") || clean.includes("salesforce") || clean.includes("crm")) return "CRM";
  if (clean.includes("instagram.com") || clean.includes("twitter.com") || clean.includes("x.com") || clean.includes("linkedin.com") || clean.includes("tiktok.com")) return "Social Media";
  if (clean.includes("youtube.com") || clean.includes("notion.so") || clean.includes("substack.com")) return "Content";
  if (clean.includes("github.com") || clean.includes("vercel.app") || clean.includes("netlify.app") || clean.includes("admin")) return "Website";
  return "Other";
}

export function formatRelativeTime(dateString?: string | null): string {
  if (!dateString) return "Never opened";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours === 1) return "1 hour ago";
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "Recently";
  }
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr + 'T00:00:00' : dateStr);
    return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

export function getDeadlineUrgency(dateStr: string): { label: string; color: string; isPast: boolean } {
  if (!dateStr) return { label: "", color: "", isPast: false };
  try {
    const target = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr + 'T00:00:00' : dateStr);
    if (Number.isNaN(target.getTime())) return { label: dateStr, color: "text-slate-400", isPast: false };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `Passed (${Math.abs(diffDays)}d ago)`, color: "text-rose-400 bg-rose-500/10 border-rose-500/20", isPast: true };
    }
    if (diffDays === 0) {
      return { label: "Today", color: "text-amber-300 bg-amber-500/15 border-amber-500/30", isPast: false };
    }
    if (diffDays === 1) {
      return { label: "Tomorrow", color: "text-amber-300 bg-amber-500/15 border-amber-500/30", isPast: false };
    }
    if (diffDays <= 5) {
      return { label: `In ${diffDays} days`, color: "text-amber-400 bg-amber-500/10 border-amber-500/20", isPast: false };
    }
    return { label: formatDisplayDate(dateStr), color: "text-slate-400 bg-slate-800/60 border-slate-700/50", isPast: false };
  } catch {
    return { label: dateStr, color: "text-slate-400 bg-slate-800/60 border-slate-700/50", isPast: false };
  }
}

export function getCategoryBadge(category: string): { bg: string; text: string; border: string; iconEmoji: string } {
  const cat = category?.toLowerCase() || "";
  if (cat.includes("sheet")) return { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", iconEmoji: "📊" };
  if (cat.includes("doc")) return { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", iconEmoji: "📄" };
  if (cat.includes("drive")) return { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", iconEmoji: "📁" };
  if (cat.includes("form")) return { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", iconEmoji: "📝" };
  if (cat.includes("scholarship")) return { bg: "bg-teal-500/10", text: "text-teal-300", border: "border-teal-500/20", iconEmoji: "🏆" };
  if (cat.includes("course")) return { bg: "bg-indigo-500/10", text: "text-indigo-400", border: "border-indigo-500/20", iconEmoji: "🎓" };
  if (cat.includes("program")) return { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/20", iconEmoji: "🚀" };
  if (cat.includes("quest")) return { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/20", iconEmoji: "⚔️" };
  if (cat.includes("social")) return { bg: "bg-pink-500/10", text: "text-pink-400", border: "border-pink-500/20", iconEmoji: "📱" };
  if (cat.includes("content")) return { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20", iconEmoji: "🎬" };
  if (cat.includes("influencer")) return { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/20", iconEmoji: "🌟" };
  if (cat.includes("crm")) return { bg: "bg-blue-600/10", text: "text-sky-400", border: "border-sky-500/20", iconEmoji: "📊" };
  if (cat.includes("website")) return { bg: "bg-emerald-500/10", text: "text-emerald-300", border: "border-emerald-500/20", iconEmoji: "🌐" };
  if (cat.includes("marketing")) return { bg: "bg-amber-600/10", text: "text-amber-300", border: "border-amber-500/20", iconEmoji: "📣" };
  if (cat.includes("supplier")) return { bg: "bg-slate-500/10", text: "text-slate-300", border: "border-slate-500/20", iconEmoji: "📦" };
  return { bg: "bg-slate-700/20", text: "text-slate-300", border: "border-slate-700/40", iconEmoji: "🔗" };
}
