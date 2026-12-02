import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import worker from "../cloudflare/worker.ts";
const schema = `
CREATE TABLE resources(id INTEGER PRIMARY KEY,name TEXT,url TEXT,category TEXT,description TEXT,person_responsible TEXT,project TEXT,deadline TEXT,tags TEXT,is_favorite INTEGER,is_pinned INTEGER,opened_count INTEGER,last_opened_at TEXT,created_at TEXT,updated_at TEXT);
CREATE TABLE tasks(id INTEGER PRIMARY KEY,title TEXT,category TEXT,status TEXT,priority TEXT,due_date TEXT,assignee TEXT,resource_id INTEGER,created_at TEXT);
CREATE TABLE upcoming_events(id INTEGER PRIMARY KEY,title TEXT,type TEXT,date TEXT,person TEXT,resource_id INTEGER,link_url TEXT,description TEXT,created_at TEXT);
CREATE TABLE activities(id INTEGER PRIMARY KEY,action TEXT,resource_id INTEGER,resource_name TEXT,user_name TEXT,details TEXT,created_at TEXT);
CREATE TABLE custom_categories(id INTEGER PRIMARY KEY,name TEXT UNIQUE,icon TEXT,color TEXT,created_at TEXT);`;
function fixture(){
  const db=new DatabaseSync(":memory:");db.exec(schema);
  const DB={prepare(sql){const stmt=db.prepare(sql);let args=[];return{bind(...v){args=v;return this},async all(){return{results:stmt.all(...args)}},async first(){return stmt.get(...args)??null},async run(){return stmt.run(...args)}}}};
  const env={DB,ASSETS:{fetch:async()=>new Response("workspace frontend")}};
  const req=(path,method="GET",data)=>worker.fetch(new Request("https://workspace.test"+path,{method,...(data===undefined?{}:{body:JSON.stringify(data),headers:{"Content-Type":"application/json"}})}),env);
  return {db,env,req};
}
test("frontend, existing D1 data, and safe reset",async()=>{const {db,req}=fixture();db.exec("INSERT INTO tasks(id,title,status) VALUES(10,'Existing task','todo')");assert.equal(await (await req("/")).text(),"workspace frontend");assert.equal((await req("/api/health")).status,200);assert.equal((await (await req("/api/tasks")).json())[0].title,"Existing task");assert.equal((await req("/api/seed","POST")).status,410);assert.equal(db.prepare("SELECT count(*) n FROM tasks").get().n,1);db.close()});
test("task and resource CRUD, status, search and links",async()=>{const {req,db}=fixture();const r=await (await req("/api/resources","POST",{name:"Sheet",url:"https://docs.google.com/",deadline:"2026-12-10"})).json();assert.equal(r.name,"Sheet");const t=await (await req("/api/tasks","POST",{title:"Plan",resourceId:r.id})).json();assert.equal(t.resourceId,r.id);assert.equal((await (await req("/api/tasks/"+t.id,"PUT",{status:"completed"})).json()).status,"completed");assert.equal((await (await req("/api/resources/"+r.id+"/toggle-favorite","POST")).json()).isFavorite,true);assert.equal((await (await req("/api/resources/"+r.id+"/open","POST",{userName:"Team"})).json()).openedCount,1);assert.equal((await (await req("/api/search?q=plan")).json()).total,1);assert.equal((await (await req("/api/upcoming")).json()).length,1);assert.equal((await req("/api/tasks/"+t.id,"DELETE")).status,200);assert.equal((await (await req("/api/tasks")).json()).length,0);db.close()});
test("incompatible or absent database does not write",async()=>{const {db,req,env}=fixture();db.exec("DROP TABLE custom_categories");assert.equal((await req("/api/tasks","POST",{title:"No write"})).status,503);assert.equal(db.prepare("SELECT count(*) n FROM tasks").get().n,0);delete env.DB;assert.equal((await req("/api/health")).status,503);db.close()});
