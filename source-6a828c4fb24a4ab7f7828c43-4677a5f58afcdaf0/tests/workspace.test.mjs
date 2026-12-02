import test from "node:test";
import assert from "node:assert/strict";
import {isHttpUrl,isDateOnly,localDay,taskPatch,matchesDue,taskSummary} from "../src/utils/workspace.ts";
test("safe links",()=>{assert.ok(isHttpUrl("https://docs.google.com/"));for(const v of ["javascript:alert(1)","data:text/plain,x","https://a:b@example.com","",null]) assert.equal(isHttpUrl(v),false)});
test("calendar dates",()=>{assert.ok(isDateOnly("2028-02-29"));assert.equal(isDateOnly("2026-02-29"),false);assert.equal(localDay(new Date(2026,11,2)),"2026-12-02")});
test("task validation and allowed fields",()=>{assert.deepEqual(taskPatch({title:"  Plan ",id:9,status:"todo"},true),{title:"Plan",status:"todo"});assert.equal(taskPatch({title:" "},true),null);assert.equal(taskPatch({status:"wrong"}),null);assert.equal(taskPatch({resourceId:-1}),null);assert.deepEqual(taskPatch({resourceId:null}),{resourceId:null});assert.equal(taskPatch({id:99}),null)});
test("due filters",()=>{const t={dueDate:"2026-12-01",status:"todo"};assert.ok(matchesDue(t,"overdue","2026-12-02"));assert.equal(matchesDue({...t,status:"completed"},"overdue","2026-12-02"),false);assert.ok(matchesDue({...t,dueDate:"2026-12-02"},"today","2026-12-02"))});
test("report labels status, not completion date",()=>{assert.match(taskSummary([{title:"Review",assignee:"Team",dueDate:"",status:"completed"}],"Today filter"),/Completed \(1\)\n- Review/)});
