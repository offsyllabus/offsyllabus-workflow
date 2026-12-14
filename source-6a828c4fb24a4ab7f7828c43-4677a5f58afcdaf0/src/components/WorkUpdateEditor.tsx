import {useState} from "react";
import {Plus,Trash2} from "lucide-react";
import {parseReportItems,parseBulkTasks,completeReportItems,serializeReportItems,itemLabels,type ReportItem,type ItemStatus} from "../utils/reportItems";
type Row=ReportItem&{key:number};
let nextKey=0;
const row=(r:ReportItem):Row=>({...r,key:++nextKey});
const blank=()=>row({text:"",status:"todo"});
export function WorkUpdateEditor({initial,onChange,disabled,adding=false}:{initial:string;onChange:(content:string)=>void;disabled:boolean;adding?:boolean}){
 const [items,setItems]=useState<Row[]>(()=>{const old=parseReportItems(initial);return old.length?old.map(row):[blank()]});
 const [bulkOpen,setBulkOpen]=useState(false),[paste,setPaste]=useState(""),[bulkStatus,setBulkStatus]=useState<ItemStatus>("todo"),[selected,setSelected]=useState<Set<number>>(new Set());
 const change=(next:Row[])=>{setItems(next);onChange(serializeReportItems(next))};
 const populated=items.filter(r=>r.text.trim());
 const selectedCount=populated.filter(r=>selected.has(r.key)).length;
 const preview=parseBulkTasks(paste,bulkStatus);
 const overLimit=preview.length>100||serializeReportItems([...items,...preview]).length>20000;
 const addBulk=()=>{if(!preview.length||overLimit)return;change([...populated,...preview.map(row)]);setPaste("");setBulkOpen(false)};
 return <section className="os-report-editor" aria-label="Daily task list">
  <div className="os-row os-editor-heading"><div className="os-grow"><strong>Daily tasks</strong><small>Paste multiple tasks or add them individually.</small></div><span className="os-pill">{populated.filter(r=>r.status==="completed").length}/{populated.length} done</span></div>
  <div className="os-filters os-bulk-actions">
   <button type="button" className="os-btn os-primary" disabled={disabled} aria-expanded={bulkOpen} onClick={()=>setBulkOpen(v=>!v)}>Bulk add</button>
   <button type="button" className="os-btn" disabled={disabled||!populated.length} onClick={()=>setSelected(selectedCount===populated.length?new Set():new Set(populated.map(r=>r.key)))}>{populated.length>0&&selectedCount===populated.length?"Clear selection":"Select all"}</button>
   <button type="button" className="os-btn" disabled={disabled||!selectedCount} onClick={()=>{change(completeReportItems(items,new Set(items.flatMap((r,i)=>selected.has(r.key)?[i]:[]))));setSelected(new Set())}}>Mark selected done ({selectedCount})</button>
   <button type="button" className="os-btn" disabled={disabled||!populated.some(r=>r.status!=="completed")} onClick={()=>{change(completeReportItems(items));setSelected(new Set())}}>Mark all done</button>
  </div>
  {bulkOpen&&<div className="os-paste">
   <label>Paste tasks (one per line)<textarea aria-label="Bulk task text" placeholder={"Update website SEO\nAdd scholarships\nReview courses"} rows={5} value={paste} disabled={disabled} onChange={e=>setPaste(e.target.value)}/></label>
   <label>Default status<select disabled={disabled} value={bulkStatus} onChange={e=>setBulkStatus(e.target.value as ItemStatus)}>{Object.entries(itemLabels).filter(([v])=>v!=="unspecified").map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <p className="os-muted">{preview.length} tasks detected. Numbered and bulleted lists are supported. Explicit status tags take priority.</p>
   {overLimit&&<p role="alert">Use at most 100 tasks per paste and 20,000 characters per report.</p>}
   <div className="os-filters"><button type="button" className="os-btn os-primary" disabled={disabled||!preview.length||overLimit} onClick={addBulk}>Add {preview.length} tasks to list</button><button type="button" className="os-btn" disabled={disabled} onClick={()=>setBulkOpen(false)}>Close bulk entry</button></div>
  </div>}
  {items.map((r,i)=><div className="os-entry-row" key={r.key}>
   <input className="os-entry-select" type="checkbox" aria-label={"Select task "+(i+1)} disabled={disabled||!r.text.trim()} checked={selected.has(r.key)&&!!r.text.trim()} onChange={e=>{const checked=e.target.checked;setSelected(old=>{const next=new Set(old);if(checked)next.add(r.key);else next.delete(r.key);return next})}}/>
   <span className="os-entry-number">{i+1}</span>
   <div className="os-entry-fields"><textarea aria-label={"Task "+(i+1)} placeholder="Enter task details…" rows={2} disabled={disabled} value={r.text} onChange={e=>change(items.map(x=>x.key===r.key?{...x,text:e.target.value.replace(/\r?\n/g," ")}:x))}/>
   <select aria-label={"Status of task "+(i+1)} disabled={disabled} value={r.status} onChange={e=>change(items.map(x=>x.key===r.key?{...x,status:e.target.value as ItemStatus}:x))}>{Object.entries(itemLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
   <button type="button" className="os-icon os-danger" aria-label={"Remove task "+(i+1)} disabled={disabled} onClick={()=>change(items.filter(x=>x.key!==r.key))}><Trash2 size={16}/></button>
  </div>)}
  <div className="os-filters"><button type="button" className="os-btn os-primary" disabled={disabled} onClick={()=>change([...items,blank()])}><Plus size={16}/> Add another task</button></div>
  <p className="os-muted">{adding?"New tasks are added to the selected date, without replacing existing tasks.":"Edit existing tasks or change their status."} Saving makes this report a draft; submit it to Amay when ready.</p>
 </section>
}
