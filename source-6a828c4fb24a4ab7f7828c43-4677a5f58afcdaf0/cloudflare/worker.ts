import {isHttpUrl,isDateOnly,taskPatch} from "../src/utils/workspace.ts";
import {entriesApi} from "./entries.ts";

type Value = string | number | null;
type Row = Record<string, any>;
interface Statement {
  bind(...values: Value[]): Statement;
  all<T = Row>(): Promise<{results:T[]}>;
  first<T = Row>(): Promise<T|null>;
  run(): Promise<unknown>;
}
export interface Database { prepare(sql:string):Statement; batch(statements:Statement[]):Promise<unknown[]> }
interface Env { DB?: Database; ASSETS: {fetch(request:Request):Promise<Response>} }
const columns = {
  resources: ["id","name","url","category","description","personResponsible","project","deadline","tags","isFavorite","isPinned","openedCount","lastOpenedAt","createdAt","updatedAt"],
  tasks: ["id","title","category","status","priority","dueDate","assignee","resourceId","createdAt"],
  upcoming_events: ["id","title","type","date","person","resourceId","linkUrl","description","createdAt"],
  activities: ["id","action","resourceId","resourceName","userName","details","createdAt"],
  custom_categories: ["id","name","icon","color","createdAt"],
} as const;
type Table = keyof typeof columns;
const tables = Object.keys(columns) as Table[];
const snake = (s:string) => s.replace(/[A-Z]/g,m=>"_"+m.toLowerCase());
const qi = (s:string) => '"' + s.replaceAll('"','""') + '"';
const json = (data:unknown,status=200) => Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
const bad = (message:string,status=400) => json({error:message},status);
const now = () => new Date().toISOString();
const text = (value:unknown) => typeof value==="string" ? value.trim() : "";
class InputError extends Error {}
class SchemaError extends Error {}
type Mapping = Record<Table,Record<string,string>>;
// Introspect column names only. Never create, seed, alter or reset a remote database.
async function schema(db:Database):Promise<Mapping> {
  const mappings = {} as Mapping;
  for(const table of tables){
    const result = await db.prepare("PRAGMA table_info("+qi(table)+")").all<{name:string}>();
    const names = new Set(result.results.map(r=>r.name));
    const mapping:Record<string,string> = {};
    for(const key of columns[table]){
      const actual = [snake(key),key].find(n=>names.has(n));
      if(!actual) throw new SchemaError("Existing D1 schema needs review: "+table+"."+snake(key));
      mapping[key]=actual;
    }
    mappings[table]=mapping;
  }
  return mappings;
}
function store(db:Database,mapping:Mapping){
  const projection = (t:Table) => columns[t].map(k=>qi(mapping[t][k])+" AS "+qi(k)).join(", ");
  const normalize = (t:Table,r:Row):Row => {
    if(t==="resources"){r.isFavorite=Boolean(Number(r.isFavorite));r.isPinned=Boolean(Number(r.isPinned));r.openedCount=Number(r.openedCount||0)}
    for(const k of ["createdAt","updatedAt","lastOpenedAt"]) {
      if(typeof r[k]==="number") r[k]=new Date(r[k]<1e12?r[k]*1000:r[k]).toISOString();
      else if(typeof r[k]==="string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(r[k])) r[k]=r[k].replace(" ","T")+"Z";
    }
    return r;
  };
  const col = (t:Table,k:string) => qi(mapping[t][k]);
  const val = (v:unknown):Value => typeof v==="boolean"?Number(v):typeof v==="string"||typeof v==="number"?v:null;
  const query = (t:Table,suffix="",args:Value[]=[]) => db.prepare("SELECT "+projection(t)+" FROM "+qi(t)+" "+suffix).bind(...args);
  const list = async(t:Table,suffix="",args:Value[]=[]) => (await query(t,suffix,args).all()).results.map(r=>normalize(t,r));
  const get = async(t:Table,id:number) => (await list(t,"WHERE "+col(t,"id")+" = ?",[id]))[0]??null;
  const entries = (t:Table,data:Row) => Object.entries(data).filter(([k,v])=>k!=="id"&&Object.hasOwn(mapping[t],k)&&v!==undefined);
  const insert = async(t:Table,data:Row) => {
    const e=entries(t,data);const row=await db.prepare("INSERT INTO "+qi(t)+" ("+e.map(([k])=>col(t,k)).join(",")+") VALUES ("+e.map(()=>"?").join(",")+") RETURNING "+projection(t)).bind(...e.map(([,v])=>val(v))).first();
    if(!row) throw Error("Insert returned no row");return normalize(t,row);
  };
  const update = async(t:Table,id:number,data:Row) => {
    const e=entries(t,data);if(!e.length)return get(t,id);
    const row=await db.prepare("UPDATE "+qi(t)+" SET "+e.map(([k])=>col(t,k)+" = ?").join(",")+" WHERE "+col(t,"id")+" = ? RETURNING "+projection(t)).bind(...e.map(([,v])=>val(v)),id).first();
    return row?normalize(t,row):null;
  };
  const remove = async(t:Table,id:number) => {await db.prepare("DELETE FROM "+qi(t)+" WHERE "+col(t,"id")+" = ?").bind(id).run()};
  return {list,get,insert,update,remove,col};
}
async function body(req:Request):Promise<Row>{
  try{const data=await req.json();if(!data||typeof data!=="object"||Array.isArray(data))throw Error();return data as Row;}
  catch{throw new InputError("Invalid JSON body")}
}
const matches=(row:Row,keys:string[],q:string)=>!q||keys.some(k=>String(row[k]??"").toLowerCase().includes(q));
const resourceKeys=["name","description","category","project","tags","personResponsible","url"];
function resourcePatch(data:Row,create=false):Row {
  const result:Row={};
  for(const k of ["name","url","category","description","personResponsible","project","deadline","tags"]){
    if(data[k]===undefined)continue;
    if(typeof data[k]!=="string")throw new InputError("Invalid "+k);
    result[k]=data[k].trim();
  }
  if((create||"name" in result)&&!result.name)throw new InputError("Resource name is required");
  if((create||"url" in result)&&!isHttpUrl(result.url))throw new InputError("A valid HTTP(S) link is required");
  if(result.deadline&&!isDateOnly(result.deadline))throw new InputError("Invalid deadline");
  for(const k of ["isFavorite","isPinned"]){if(data[k]!==undefined){if(typeof data[k]!=="boolean")throw new InputError("Invalid "+k);result[k]=data[k]}}
  return result;
}
async function api(req:Request,env:Env):Promise<Response>{
  const url=new URL(req.url),path=url.pathname.replace(/\/$/,""),method=req.method;
  if(path==="/api/seed")return bad("Workspace reset is disabled",410);
  if(!env.DB)return bad("Workspace database binding DB is missing",503);
  const db=env.DB;
  try{
    const s=store(db,await schema(db));
    if(path==="/api/entries"||path.startsWith("/api/entries/"))return entriesApi(req,db,path);
    if(path==="/api/health"&&method==="GET")return json({status:"ok",database:"d1",schema:"compatible"});
    const log=async(action:string,r:Row,userName:string,details:string)=>{await s.insert("activities",{action,resourceId:r.id,resourceName:r.name,userName,details,createdAt:now()})};
    if(path==="/api/resources"){
      if(method==="GET"){
        const q=(url.searchParams.get("search")||"").trim().toLowerCase();
        let rows=(await s.list("resources")).filter(r=>matches(r,resourceKeys,q));
        for(const [param,key] of [["category","category"],["project","project"],["person","personResponsible"]]){
          const v=url.searchParams.get(param);if(v&&v!=="all")rows=rows.filter(r=>String(r[key]??"").toLowerCase()===v.toLowerCase());
        }
        if(url.searchParams.get("favorite")==="true")rows=rows.filter(r=>r.isFavorite);
        if(url.searchParams.get("pinned")==="true")rows=rows.filter(r=>r.isPinned);
        const sort=url.searchParams.get("sort")||"recently_used";
        rows.sort((a,b)=>sort==="name_asc"?String(a.name).localeCompare(String(b.name)):sort==="deadline"?String(a.deadline||"9999").localeCompare(String(b.deadline||"9999")):sort==="recently_added"?String(b.createdAt||"").localeCompare(String(a.createdAt||"")):String(b.lastOpenedAt||"").localeCompare(String(a.lastOpenedAt||""))||b.openedCount-a.openedCount);
        return json(rows);
      }
      if(method==="POST"){
        const data=resourcePatch(await body(req),true),stamp=now();
        const r=await s.insert("resources",{category:"Other",description:"",personResponsible:"",project:"",deadline:"",tags:"",isFavorite:false,isPinned:false,openedCount:0,lastOpenedAt:null,...data,createdAt:stamp,updatedAt:stamp});
        await log("created",r,r.personResponsible||"Team Member","Created resource");
        if(r.deadline)await s.insert("upcoming_events",{title:r.name+" Deadline",type:["scholarship","course","quest","content"].find(t=>String(r.category).toLowerCase().includes(t))||"resource",date:r.deadline,person:r.personResponsible,resourceId:r.id,linkUrl:r.url,description:r.description,createdAt:stamp});
        return json(r,201);
      }
    }
    const resource=path.match(/^\/api\/resources\/(\d+)(?:\/([^/]+))?$/);
    if(resource){
      const id=Number(resource[1]),action=resource[2],r=await s.get("resources",id);
      if(!r)return bad("Resource not found",404);
      if(!action&&method==="GET")return json({resource:r,activities:await s.list("activities","WHERE "+s.col("activities","resourceId")+" = ? ORDER BY "+s.col("activities","createdAt")+" DESC LIMIT 10",[id])});
      if(!action&&method==="PUT"){
        const data=resourcePatch(await body(req));
        const updated=await s.update("resources",id,{...data,updatedAt:now()});
        if(!updated)return bad("Resource not found",404);
        await log("updated",updated,updated.personResponsible||"Team Member","Updated resource");
        return json(updated);
      }
      if(!action&&method==="DELETE"){await s.remove("resources",id);await log("deleted",r,"Team Member","Deleted resource");return json({success:true})}
      if(method==="POST"&&action==="open"){
        const data=await body(req);const stamp=now();
        const count=s.col("resources","openedCount");
        await db.prepare("UPDATE resources SET "+count+" = COALESCE("+count+",0)+1, "+s.col("resources","lastOpenedAt")+" = ?, "+s.col("resources","updatedAt")+" = ? WHERE "+s.col("resources","id")+" = ?").bind(stamp,stamp,id).run();
        const updated=await s.get("resources",id);if(!updated)return bad("Resource not found",404);
        await log("opened",updated,text(data.userName)||"Team Member","Opened link");return json(updated);
      }
      if(method==="POST"&&(action==="toggle-favorite"||action==="toggle-pinned")){
        const key=action==="toggle-favorite"?"isFavorite":"isPinned",column=s.col("resources",key);
        await db.prepare("UPDATE resources SET "+column+" = CASE WHEN COALESCE("+column+",0)=0 THEN 1 ELSE 0 END, "+s.col("resources","updatedAt")+" = ? WHERE "+s.col("resources","id")+" = ?").bind(now(),id).run();
        return json(await s.get("resources",id));
      }
    }
    if(path==="/api/tasks"){
      if(method==="GET")return json(await s.list("tasks","ORDER BY "+s.col("tasks","createdAt")+" DESC"));
      if(method==="POST"){
        const patch=taskPatch(await body(req),true);if(!patch)return bad("Invalid task details");
        return json(await s.insert("tasks",{category:"General",status:"todo",priority:"medium",dueDate:"",assignee:"Abhishek",resourceId:null,...patch,createdAt:now()}),201);
      }
    }
    const task=path.match(/^\/api\/tasks\/(\d+)$/);
    if(task){
      const id=Number(task[1]);
      if(method==="PUT"){const patch=taskPatch(await body(req));if(!patch)return bad("Invalid task details");const updated=await s.update("tasks",id,patch);return updated?json(updated):bad("Task not found",404)}
      if(method==="DELETE"){await s.remove("tasks",id);return json({success:true})}
    }
    if(path==="/api/upcoming"){
      if(method==="GET")return json(await s.list("upcoming_events","ORDER BY "+s.col("upcoming_events","date")+" ASC"));
      if(method==="POST"){
        const data=await body(req);if(!text(data.title)||!isDateOnly(data.date)||(data.linkUrl&&!isHttpUrl(data.linkUrl)))return bad("Title, valid date and valid link are required");
        return json(await s.insert("upcoming_events",{title:text(data.title),type:text(data.type)||"general",date:data.date,person:text(data.person),resourceId:Number.isSafeInteger(data.resourceId)?data.resourceId:null,linkUrl:text(data.linkUrl),description:text(data.description),createdAt:now()}),201);
      }
    }
    const upcoming=path.match(/^\/api\/upcoming\/(\d+)$/);
    if(upcoming&&method==="PUT"){
      const data=await body(req);if(!text(data.title)||!isDateOnly(data.date)||(data.linkUrl&&!isHttpUrl(data.linkUrl)))return bad("Title, valid date and valid link are required");
      const row=await s.update("upcoming_events",Number(upcoming[1]),{title:text(data.title),date:data.date,person:text(data.person),linkUrl:text(data.linkUrl),description:text(data.description)});return row?json(row):bad("Date not found",404);
    }
    if(upcoming&&method==="DELETE"){await s.remove("upcoming_events",Number(upcoming[1]));return json({success:true})}
    if(path==="/api/activities"&&method==="GET")return json(await s.list("activities","ORDER BY "+s.col("activities","createdAt")+" DESC LIMIT 20"));
    if(path==="/api/categories"){
      if(method==="GET")return json(await s.list("custom_categories"));
      if(method==="POST"){const data=await body(req);if(!text(data.name))return bad("Category name is required");const existing=(await s.list("custom_categories")).find(r=>r.name.toLowerCase()===text(data.name).toLowerCase());if(existing)return bad("Category already exists",409);return json(await s.insert("custom_categories",{name:text(data.name),icon:text(data.icon)||"Folder",color:text(data.color)||"blue",createdAt:now()}),201)}
    }
    if(path==="/api/search"&&method==="GET"){
      const q=(url.searchParams.get("q")||"").trim().toLowerCase();
      const resources=(await s.list("resources")).filter(r=>matches(r,resourceKeys,q));
      const tasks=(await s.list("tasks")).filter(r=>matches(r,["title","category","assignee"],q));
      const upcoming=(await s.list("upcoming_events")).filter(r=>matches(r,["title","type","person","description"],q));
      return json({query:q,resources:q?resources:resources.slice(0,5),tasks:q?tasks:tasks.slice(0,5),upcoming:q?upcoming:upcoming.slice(0,5),total:resources.length+tasks.length+upcoming.length});
    }
    return bad("Endpoint not found",404);
  }catch(error){
    if(error instanceof InputError)return bad(error.message);
    if(error instanceof SchemaError)return bad(error.message,503);
    console.error("Workspace D1 request failed",error);
    return bad("Workspace database request failed",500);
  }
}
export default {async fetch(request:Request,env:Env):Promise<Response>{
  const path=new URL(request.url).pathname;
  if(path==="/api"||path.startsWith("/api/"))return api(request,env);
  return env.ASSETS.fetch(request);
}};
