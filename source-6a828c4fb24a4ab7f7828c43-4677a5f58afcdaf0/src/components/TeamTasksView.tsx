import React, { useState } from "react";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import type { TaskItem, Resource } from "../types";
import { TEAM_MEMBERS, PROJECTS_LIST } from "../utils/helpers";
import { isHttpUrl, localDay, matchesDue, taskSummary } from "../utils/workspace";
interface Props {
  currentUser: string;
  tasks: TaskItem[];
  resources: Resource[];
  onAddTask: (task: Partial<TaskItem>) => Promise<void>;
  onUpdateTask: (id: number, task: Partial<TaskItem>) => Promise<void>;
  onDeleteTask: (id: number) => Promise<void>;
}
const field = "rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-200 min-w-0";
const button = "rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-sm disabled:opacity-50";
const statuses: TaskItem["status"][] = ["todo","in_progress","completed"];
const statusLabel = {todo:"To do",in_progress:"In progress",completed:"Completed"};
const priorities: TaskItem["priority"][] = ["low","medium","high","urgent"];
const blank = (assignee: string): Partial<TaskItem> => ({title:"",category:"General",priority:"medium",assignee,dueDate:localDay(),status:"todo",resourceId:null});
export const TeamTasksView: React.FC<Props> = ({currentUser,tasks,resources,onAddTask,onUpdateTask,onDeleteTask}) => {
  const [owner,setOwner] = useState("all");
  const [status,setStatus] = useState("all");
  const [due,setDue] = useState("all");
  const [search,setSearch] = useState("");
  const [form,setForm] = useState<Partial<TaskItem> | null>(null);
  const [editing,setEditing] = useState<number | null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [report,setReport] = useState("");
  const today = localDay();
  const people = [...new Set([...TEAM_MEMBERS.map(m => m.name),currentUser,...tasks.map(t => t.assignee)].filter(Boolean))];
  const categories = [...new Set(["General",...PROJECTS_LIST,...tasks.map(t => t.category)].filter(Boolean))];
  const visible = tasks.filter(t => (owner === "all" || t.assignee === (owner === "mine" ? currentUser : owner)) && (status === "all" || t.status === status) && matchesDue(t,due,today) && [t.title,t.category,t.assignee].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const done = visible.filter(t => t.status === "completed").length;
  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true); setMessage("");
    try { await action(); } catch(e) { setMessage(e instanceof Error ? e.message : "Could not save changes. Try again."); }
    finally { setBusy(false); }
  };
  const patch = (value: Partial<TaskItem>) => setForm(prev => prev ? {...prev,...value} : prev);
  const openEdit = (t: TaskItem) => { setEditing(t.id); const {title,category,priority,assignee,dueDate,status,resourceId} = t; setForm({title,category,priority,assignee,dueDate,status,resourceId:resourceId ?? null}); };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.title?.trim()) return;
    const data = {...form,title:form.title.trim()};
    void run(async () => { if (editing === null) await onAddTask(data); else await onUpdateTask(editing,data); setForm(null); });
  };
  const copyReport = async () => {
    const value = taskSummary(visible,today+" | "+(owner === "mine" ? currentUser : owner === "all" ? "All assignees" : owner)+" | "+due+" | "+status);
    setReport(value);
    try { await navigator.clipboard.writeText(value); setMessage("Task summary copied."); }
    catch { setMessage("Select and copy the summary below."); }
  };
  return <section className="space-y-5 pb-12">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
      <div><h1 className="text-2xl font-extrabold text-white">Team Tasks & Focus</h1><p className="text-sm text-slate-400">Plan work, track deadlines and share progress.</p></div>
      <button className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold" disabled={busy} onClick={() => {setEditing(null);setForm(blank(currentUser));}}><Plus className="inline w-4 h-4 mr-1"/>Add task</button>
    </header>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[["Open",tasks.filter(t=>t.status!=="completed").length],["Due today",tasks.filter(t=>matchesDue(t,"today",today)&&t.status!=="completed").length],["Overdue",tasks.filter(t=>matchesDue(t,"overdue",today)).length],["Completed",tasks.filter(t=>t.status==="completed").length]].map(([label,n]) => <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-3"><p className="text-xs text-slate-400">{label}</p><p className="text-2xl font-semibold">{n}</p></div>)}
    </div>
    {message && <p role="status" className="text-sm text-amber-300">{message}</p>}
    {form && <form onSubmit={save} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
      <h2 className="font-semibold">{editing === null ? "New task" : "Edit task"}</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="grid gap-1 text-xs">Task title<input required maxLength={500} className={field} value={form.title ?? ""} onChange={e=>patch({title:e.target.value})}/></label>
        <label className="grid gap-1 text-xs">Project<select className={field} value={form.category} onChange={e=>patch({category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="grid gap-1 text-xs">Assignee<select className={field} value={form.assignee} onChange={e=>patch({assignee:e.target.value})}>{people.map(n=><option key={n}>{n}</option>)}</select></label>
        <label className="grid gap-1 text-xs">Priority<select className={field} value={form.priority} onChange={e=>patch({priority:e.target.value as TaskItem["priority"]})}>{priorities.map(n=><option key={n}>{n}</option>)}</select></label>
        <label className="grid gap-1 text-xs">Due date<input className={field} type="date" value={form.dueDate ?? ""} onChange={e=>patch({dueDate:e.target.value})}/></label>
        <label className="grid gap-1 text-xs">Status<select className={field} value={form.status} onChange={e=>patch({status:e.target.value as TaskItem["status"]})}>{statuses.map(n=><option key={n} value={n}>{statusLabel[n]}</option>)}</select></label>
        <label className="grid gap-1 text-xs sm:col-span-2">Linked resource<select className={field} value={form.resourceId ?? ""} onChange={e=>patch({resourceId:e.target.value ? Number(e.target.value) : null})}><option value="">None</option>{form.resourceId && !resources.some(r=>r.id===form.resourceId) && <option value={form.resourceId}>Unavailable resource</option>}{resources.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      </div>
      <div className="flex gap-2 justify-end"><button type="button" className={button} disabled={busy} onClick={()=>setForm(null)}>Cancel</button><button className="rounded-xl bg-indigo-600 px-4 py-2 text-sm disabled:opacity-50" disabled={busy} type="submit">{busy?"Saving…":"Save task"}</button></div>
    </form>}
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        <input aria-label="Search tasks" placeholder="Search tasks…" className={field+" flex-1"} value={search} onChange={e=>setSearch(e.target.value)}/>
        <select aria-label="Assignee filter" className={field} value={owner} onChange={e=>setOwner(e.target.value)}><option value="all">All assignees</option><option value="mine">My tasks ({currentUser})</option>{people.map(n=><option key={n}>{n}</option>)}</select>
        <select aria-label="Status filter" className={field} value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{statuses.map(n=><option key={n} value={n}>{statusLabel[n]}</option>)}</select>
        <select aria-label="Deadline filter" className={field} value={due} onChange={e=>setDue(e.target.value)}><option value="all">All dates</option><option value="today">Today</option><option value="overdue">Overdue</option><option value="undated">No due date</option></select>
      </div>
      <div className="flex flex-wrap items-center gap-3"><span className="text-sm text-slate-400">{done} of {visible.length} completed</span><progress aria-label="Task completion" className="flex-1 min-w-20 accent-indigo-500" max={visible.length || 1} value={done}/><button className={button} onClick={()=>void copyReport()}>Copy work summary</button></div>
      {report && <label className="grid gap-1 text-xs">Current task status report<textarea readOnly rows={7} className={field} value={report}/><button className={button} onClick={()=>setReport("")}>Close summary</button></label>}
    </div>
    {visible.length===0 && <p className="text-sm text-slate-400 p-5 text-center">No tasks match these filters.</p>}
    <div className="space-y-2">{visible.map(t=>{
      const resource=resources.find(r=>r.id===t.resourceId);
      return <article key={t.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-40"><h3 className={"font-medium break-words "+(t.status==="completed"?"line-through text-slate-400":"text-slate-100")}>{t.title}</h3><p className="text-xs text-slate-400">{t.assignee} · {t.category} · {t.priority} priority {t.dueDate && " · Due "+t.dueDate}</p>{matchesDue(t,"overdue",today)&&<span className="text-xs text-rose-300">Overdue</span>}{resource && isHttpUrl(resource.url)&&<a href={resource.url} target="_blank" rel="noopener noreferrer" className="block text-xs text-indigo-300 underline break-all"><ExternalLink className="inline w-3 h-3 mr-1"/>{resource.name}</a>}</div>
        <select aria-label={"Status for "+t.title} className={field} disabled={busy} value={t.status} onChange={e=>{const value=e.target.value as TaskItem["status"];void run(()=>onUpdateTask(t.id,{status:value}));}}>{statuses.map(n=><option key={n} value={n}>{statusLabel[n]}</option>)}</select>
        <button className={button} disabled={busy} aria-label={"Edit "+t.title} onClick={()=>openEdit(t)}><Pencil className="w-4 h-4"/></button>
        <button className={button+" text-rose-300"} disabled={busy} aria-label={"Delete "+t.title} onClick={()=>{if(confirm("Delete this task?"))void run(()=>onDeleteTask(t.id));}}><Trash2 className="w-4 h-4"/></button>
      </article>;
    })}</div>
  </section>;
};
