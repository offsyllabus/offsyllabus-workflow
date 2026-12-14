import test from "node:test";
import assert from "node:assert/strict";
import {parseReportItems,serializeReportItems,reportSummary} from "../src/utils/reportItems.ts";
test("legacy numbered updates remove only list formatting and do not infer completion",()=>{
 const items=parseReportItems("Today's Tasks:\n\n1. Review the website.\n2. Follow up on pending Facebook email IDs — awaiting confirmation.");
 assert.deepEqual(items,[{text:"Review the website.",status:"unspecified"},{text:"Follow up on pending Facebook email IDs — awaiting confirmation.",status:"unspecified"}]);
 assert.equal(reportSummary("Today's work update","2026-12-02",serializeReportItems(items)),"Today's work update — 2026-12-02\n\n1. Review the website.\n2. Follow up on pending Facebook email IDs — awaiting confirmation.");
});
test("statuses persist and copy shows the current state",()=>{
 const items=[{text:"Website review",status:"completed"},{text:"Facebook email IDs",status:"waiting"},{text:"Deployment",status:"in_progress"},{text:"Next task",status:"todo"}];
 assert.deepEqual(parseReportItems(serializeReportItems(items)),items);
 assert.match(reportSummary("Update","2026-12-02",serializeReportItems(items)),/2\. Facebook email IDs — Waiting/);
 assert.equal(serializeReportItems([{text:" ",status:"todo"}]),"");
});

import {parseBulkTasks,completeReportItems,readDailyTaskImport} from "../src/utils/reportItems.ts";
test("bulk paste defaults, explicit status and selected completion",()=>{
 const items=parseBulkTasks("Today's Tasks:\n1. SEO\n- [waiting] Approval\n• Courses","in_progress");
 assert.deepEqual(items,[{text:"SEO",status:"in_progress"},{text:"Approval",status:"waiting"},{text:"Courses",status:"in_progress"}]);
 assert.deepEqual(completeReportItems(items,new Set([0,2])).map(x=>x.status),["completed","waiting","completed"]);
 assert.deepEqual(completeReportItems(items).map(x=>x.status),["completed","completed","completed"]);
 assert.equal(items[0].status,"in_progress");
});
test("chat import validates date and content without saving",()=>{
 const hash=value=>"#daily-import="+encodeURIComponent(JSON.stringify(value));
 assert.deepEqual(readDailyTaskImport(hash({date:"2026-12-14",content:"- SEO\n[completed] Courses"})),{date:"2026-12-14",content:"[todo] SEO\n[completed] Courses"});
 assert.equal(readDailyTaskImport("#other"),null);
 assert.throws(()=>readDailyTaskImport(hash({date:"2026-02-30",content:"SEO"})));
 assert.throws(()=>readDailyTaskImport(hash({date:"2026-12-14",content:" "})));
});
