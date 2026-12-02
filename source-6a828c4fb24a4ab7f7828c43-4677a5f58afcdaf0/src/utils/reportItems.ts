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
