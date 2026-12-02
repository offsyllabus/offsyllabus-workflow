import {useState} from "react";
import {Plus,Trash2} from "lucide-react";
import {parseReportItems,serializeReportItems,itemLabels,type ReportItem,type ItemStatus} from "../utils/reportItems";
type Row=ReportItem&{key:number};
let nextKey=0;
const row=(r:ReportItem):Row=>({...r,key:++nextKey});
const blank=()=>row({text:"",status:"todo"});
export function WorkUpdateEditor({initial,onChange,disabled}:{initial:string;onChange:(content:string)=>void;disabled:boolean}){
 const [items,setItems]=useState<Row[]>(()=>{const old=parseReportItems(initial);return old.length?old.map(row):[blank()]});
 const [paste,setPaste]=useState("");
 const [showPaste,setShowPaste]=useState(false);
 const change=(next:Row[])=>{setItems(next);onChange(serializeReportItems(next))};
 const importList=()=>{const parsed=parseReportItems(paste).map(r=>row({...r,status:r.status==="unspecified"?"todo":r.status}));if(!parsed.length)return;change([...items.filter(r=>r.text.trim()),...parsed]);setPaste("");setShowPaste(false)};
 return <section className="os-report-editor" aria-label="Daily task list">
  <div className="os-row os-editor-heading"><div className="os-grow"><strong>Daily tasks</strong><small>Add each task and choose its current status.</small></div><span className="os-pill">{items.filter(r=>r.text.trim()).length} items</span></div>
  {items.map((r,i)=><div className="os-entry-row" key={r.key}>
   <span className="os-entry-number">{i+1}</span>
   <div className="os-entry-fields"><textarea aria-label={"Task "+(i+1)} placeholder="Enter task details…" rows={2} disabled={disabled} value={r.text} onChange={e=>change(items.map(x=>x.key===r.key?{...x,text:e.target.value.replace(/\r?\n/g," ")}:x))}/>
   <select aria-label={"Status of task "+(i+1)} disabled={disabled} value={r.status} onChange={e=>change(items.map(x=>x.key===r.key?{...x,status:e.target.value as ItemStatus}:x))}>{Object.entries(itemLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
   <button type="button" className="os-icon os-danger" aria-label={"Remove task "+(i+1)} disabled={disabled} onClick={()=>change(items.filter(x=>x.key!==r.key))}><Trash2 size={16}/></button>
  </div>)}
  <div className="os-filters"><button type="button" className="os-btn os-primary" disabled={disabled} onClick={()=>change([...items,blank()])}><Plus size={16}/> Add another task</button><button type="button" className="os-btn" disabled={disabled} onClick={()=>setShowPaste(v=>!v)}>Paste multiple tasks</button></div>
  {showPaste&&<div className="os-paste"><label>Paste one task per line<textarea rows={5} value={paste} disabled={disabled} onChange={e=>setPaste(e.target.value)} placeholder={"1. Review website\n2. Follow up on Facebook email IDs"}/></label><button type="button" className="os-btn os-primary" disabled={disabled||!paste.trim()} onClick={importList}>Add pasted tasks</button></div>}
  <p className="os-muted">These are daily update items, separate from assigned tasks. Saving an edited report makes it a draft; submit it again when ready.</p>
 </section>
}
