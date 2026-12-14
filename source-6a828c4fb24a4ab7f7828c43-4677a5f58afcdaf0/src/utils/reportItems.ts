export const itemLabels={todo:"To do",in_progress:"In progress",completed:"Completed",waiting:"Waiting",unspecified:"Not set"} as const;
export type ItemStatus=keyof typeof itemLabels;
export type ReportItem={text:string;status:ItemStatus};
// Accept the old plain-text reports and pasted numbered lists without changing stored data.
export function parseReportItems(content:string):ReportItem[]{
 return content.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  .filter(s=>! /^(?:today['’]s (?:tasks|work update)|daily (?:tasks|work update)|tasks|work update)\s*:\s*$/i.test(s))
  .map(s=>{
   const clean=s.replace(/^(?:\d+[.)]\s+|[-*•]\s+)/,"");
   const match=clean.match(/^\[(todo|in_progress|completed|waiting|unspecified)\]\s+(.*)$/);
   return match?{text:match[2].trim(),status:match[1] as ItemStatus}:{text:clean.trim(),status:"unspecified" as const};
  }).filter(r=>r.text.length>0);
}
export function serializeReportItems(items:ReportItem[]):string{
 return items.filter(r=>r.text.trim()).map(r=> (r.status==="unspecified"?"":"["+r.status+"] ")+r.text.trim().replace(/\r?\n/g," ")).join("\n");
}
export function reportSummary(title:string,date:string,content:string):string{
 return title+" — "+date+"\n\n"+parseReportItems(content).map((r,i)=>(i+1)+". "+r.text+(r.status==="unspecified"?"":" — "+itemLabels[r.status])).join("\n");
}

export function parseBulkTasks(content:string,defaultStatus:ItemStatus="todo"):ReportItem[]{
 return parseReportItems(content).map(item=>({...item,status:item.status==="unspecified"?defaultStatus:item.status}));
}
export function completeReportItems<T extends ReportItem>(items:T[],selected?:ReadonlySet<number>):T[]{
 return items.map((item,i)=>item.text.trim()&&(!selected||selected.has(i))?{...item,status:"completed"}:item);
}
export function readDailyTaskImport(hash:string):{date:string;content:string}|null{
 const payload=new URLSearchParams(hash.replace(/^#/,"")).get("daily-import");
 if(payload===null)return null;
 if(payload.length>10000)throw Error("Task import is too large. Use Bulk add instead.");
 const value:unknown=JSON.parse(payload);
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid task import.");
 const {date,content}=value as Record<string,unknown>;
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date||typeof content!=="string")throw Error("Invalid task date or content.");
 const items=parseBulkTasks(content);
 if(!items.length||items.length>100)throw Error("Import must contain 1 to 100 tasks.");
 return {date,content:serializeReportItems(items)};
}
