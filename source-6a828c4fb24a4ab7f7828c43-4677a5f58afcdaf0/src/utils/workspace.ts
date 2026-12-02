export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try { const url = new URL(value.trim()); return ["http:", "https:"].includes(url.protocol) && !!url.hostname && !url.username && !url.password; }
  catch { return false; }
}
export function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function localDay(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
type Patch = { title?: string; category?: string; status?: string; priority?: string; dueDate?: string; assignee?: string; resourceId?: number | null };
export function taskPatch(body: unknown, create = false): Patch | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  const patch: Patch = {};
  for (const key of ["title","category","assignee"] as const) {
    const value = b[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || !value.trim() || value.length > 500) return null;
    patch[key] = value.trim();
  }
  if (create && !patch.title) return null;
  if (b.status !== undefined) {
    if (typeof b.status !== "string" || !["todo","in_progress","completed"].includes(b.status)) return null;
    patch.status = b.status;
  }
  if (b.priority !== undefined) {
    if (typeof b.priority !== "string" || !["low","medium","high","urgent"].includes(b.priority)) return null;
    patch.priority = b.priority;
  }
  if (b.dueDate !== undefined) {
    if (b.dueDate !== "" && !isDateOnly(b.dueDate)) return null;
    patch.dueDate = b.dueDate as string;
  }
  if (b.resourceId !== undefined) {
    if (b.resourceId !== null && (typeof b.resourceId !== "number" || !Number.isSafeInteger(b.resourceId) || b.resourceId < 1)) return null;
    patch.resourceId = b.resourceId as number | null;
  }
  return Object.keys(patch).length ? patch : null;
}
export function matchesDue(task: {dueDate: string; status: string}, filter: string, today = localDay()): boolean {
  if (filter === "all") return true;
  if (filter === "today") return task.dueDate === today;
  if (filter === "overdue") return task.status !== "completed" && isDateOnly(task.dueDate) && task.dueDate < today;
  if (filter === "undated") return !task.dueDate;
  return false;
}
export function taskSummary(tasks: {title:string; status:string; assignee:string; dueDate:string}[], label:string): string {
  const sections = [["completed","Completed"],["in_progress","In progress"],["todo","To do"]];
  return ["Workspace task status — " + label, ...sections.flatMap(([status,title]) => {
    const group = tasks.filter(t => t.status === status);
    return [title + " (" + group.length + ")", ...group.map(t => "- " + t.title + " (" + t.assignee + (t.dueDate ? ", due " + t.dueDate : "") + ")")];
  })].join("\n");
}
