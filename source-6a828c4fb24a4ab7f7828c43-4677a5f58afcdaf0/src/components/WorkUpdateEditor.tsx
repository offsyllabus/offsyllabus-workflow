import {useState} from "react";
import {Plus,Trash2} from "lucide-react";
import {parseReportItems,serializeReportItems,itemLabels,type ReportItem,type ItemStatus} from "../utils/reportItems";
type Row=ReportItem&{key:number};
let nextKey=0;
const row=(r:ReportItem):Row=>({...r,key:++nextKey});
const blank=()=>row({text:"",status:"todo"});
export function WorkUpdateEditor({initial,onChange,disabled,adding=false}:{initial:string;onChange:(content:string)=>void;disabled:boolean;adding?:boolean}){
 const [items,setItems]=useState<Row[]>(()=>{const old=parseReportItems(initial);return old.length?old.map(row):[blank()]});
 const change=(next:Row[])=>{setItems(next);onChange(serializeReportItems(next))};
 return <section className="os-report-editor" aria-label="Daily task list">
  <div className="os-row os-editor-heading"><div className="os-grow"><strong>Daily tasks</strong><small>Add each task and choose its current status.</small></div><span className="os-pill">{items.filter(r=>r.text.trim()).length} items</span></div>
  {items.map((r,i)=><div className="os-entry-row" key={r.key}>
   <span className="os-entry-number">{i+1}</span>
   <div className="os-entry-fields"><textarea aria-label={"Task "+(i+1)} placeholder="Enter task details…" rows={2} disabled={disabled} value={r.text} onChange={e=>change(items.map(x=>x.key===r.key?{...x,text:e.target.value.replace(/\r?\n/g," ")}:x))}/>
   <select aria-label={"Status of task "+(i+1)} disabled={disabled} value={r.status} onChange={e=>change(items.map(x=>x.key===r.key?{...x,status:e.target.value as ItemStatus}:x))}>{Object.entries(itemLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
   <button type="button" className="os-icon os-danger" aria-label={"Remove task "+(i+1)} disabled={disabled} onClick={()=>change(items.filter(x=>x.key!==r.key))}><Trash2 size={16}/></button>
  </div>)}
  <div className="os-filters"><button type="button" className="os-btn os-primary" disabled={disabled} onClick={()=>change([...items,blank()])}><Plus size={16}/> Add another task</button></div>
  <p className="os-muted">{adding?"New tasks are added to the selected date, without replacing existing tasks.":"Edit existing tasks or change their status."} Saving makes this report a draft; submit it to Amay when ready.</p>
 </section>
}
