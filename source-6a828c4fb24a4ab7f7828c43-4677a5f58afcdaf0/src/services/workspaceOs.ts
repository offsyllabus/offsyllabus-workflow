import type {Entry} from "../types/entries";
export async function request<T>(path:string,method="GET",data?:unknown):Promise<T>{
 const res=await fetch("/api/"+path,{method,cache:"no-store",...(data===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})});
 const type=res.headers.get("content-type")||"";
 if(!type.includes("application/json"))throw Error("Workspace API is unavailable. Check Cloudflare deployment.");
 const result=await res.json();if(!res.ok)throw Error(result?.error||"Workspace request failed");return result as T;
}
export const getEntries=()=>request<Entry[]>("entries");
