import type {Database} from "./worker.ts";
import {isDateOnly} from "../src/utils/workspace.ts";
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
const error=(message:string,status=400)=>reply({error:message},status);
const table="workspace_entries_v1";
const ddl="CREATE TABLE IF NOT EXISTS workspace_entries_v1 (id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('report','note')), author TEXT NOT NULL, work_date TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)";
const select="SELECT id,kind,author,work_date AS date,title,content,status,created_at AS createdAt,updated_at AS updatedAt FROM "+table;
const valid=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
export async function entriesApi(req:Request,db:Database,path:string):Promise<Response>{
 const method=req.method,match=path.match(/^\/api\/entries\/([A-Za-z0-9_-]+)(?:\/(submit|review|append))?$/);
 if(path!=="/api/entries"&&!match)return error("Endpoint not found",404);
 try{
 const exists=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind(table).first();
 if(method==="GET"&&path==="/api/entries"){
   if(!exists)return reply([]);
   return reply((await db.prepare(select+" ORDER BY work_date DESC, updated_at DESC").all()).results);
 }
 let data:Record<string,unknown>={};
 if((method==="POST"&&(!match?.[2]||match[2]==="append"))||method==="PUT"){try{const x=await req.json();if(!x||typeof x!=="object"||Array.isArray(x))return error("Invalid body");data=x as Record<string,unknown>}catch{return error("Invalid JSON")}}
 if(path==="/api/entries"&&method==="POST"){
   const {kind,author,date,title,content}=data;
   if((kind!=="report"&&kind!=="note")||(author!=="Abhishek"&&author!=="Amay")||!isDateOnly(date)||!valid(title,250)||!valid(content,20000))return error("Invalid entry");
   if(kind==="report"&&author!=="Abhishek")return error("Employee work updates belong to Abhishek");
   // Only this new table is created, on the first valid save. Never alter existing tables.
   if(!exists)await db.prepare(ddl).run();
   const id=kind==="report"?"report_"+date+"_"+author:crypto.randomUUID(),stamp=new Date().toISOString();
   const existing=await db.prepare(select+" WHERE id=?").bind(id).first();
   if(existing)return error("An update already exists for that date. Edit it instead.",409);
   await db.prepare("INSERT INTO "+table+" (id,kind,author,work_date,title,content,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(id,kind,author,date,String(title).trim(),String(content).trim(),kind==="report"?"draft":"published",stamp,stamp).run();
   return reply(await db.prepare(select+" WHERE id=?").bind(id).first(),201);
 }
 if(!match||!exists)return error("Entry not found",404);
 const id=match[1],action=match[2],row=await db.prepare(select+" WHERE id=?").bind(id).first<Record<string,unknown>>();
 if(!row)return error("Entry not found",404);
 const stamp=new Date().toISOString();
 if(action==="append"&&method==="POST"){
   if(row.kind!=="report"||!valid(data.content,20000))return error("Valid daily tasks are required");
   const addition=String(data.content).trim();
   // Atomic append: preserve every previously saved line, even if another device has added tasks.
   const updated=await db.prepare("UPDATE "+table+" SET content=content || char(10) || ?,status=\'draft\',updated_at=? WHERE id=? AND length(content)+1+length(?)<=20000 RETURNING id").bind(addition,stamp,id,addition).first();
   if(!updated)return error("Daily report exceeds the 20,000-character limit",400);
 }else if(action&&method==="POST"){
   if(row.kind!=="report"||(action==="submit"?row.status!=="draft":row.status!=="submitted"))return error("Invalid report state",409);
   await db.prepare("UPDATE "+table+" SET status=?,updated_at=? WHERE id=?").bind(action==="submit"?"submitted":"reviewed",stamp,id).run();
 }else if(!action&&method==="PUT"){
   if(!valid(data.title,250)||!valid(data.content,20000))return error("Title and content required");
   await db.prepare("UPDATE "+table+" SET title=?,content=?,status=?,updated_at=? WHERE id=?").bind(String(data.title).trim(),String(data.content).trim(),row.kind==="report"?"draft":"published",stamp,id).run();
 }else if(!action&&method==="DELETE"){
   await db.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();return reply({success:true});
 }else return error("Method not allowed",405);
 return reply(await db.prepare(select+" WHERE id=?").bind(id).first());
 }catch(e){console.error("Workspace entries request failed",e);return error("Could not save or load workspace entries",500)}
}
