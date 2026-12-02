import assert from "node:assert/strict";
import {existsSync,readFileSync,rmSync} from "node:fs";
import {spawnSync} from "node:child_process";
const id="00000000-0000-4000-8000-000000000001";
const path="wrangler.generated.json";
if(existsSync(path))throw Error("Refusing to overwrite existing deployment configuration in smoke test");
try {
  const run=spawnSync(process.execPath,["cloudflare/configure.mjs"],{env:{...process.env,WORKSPACE_D1_ID:id},encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const c=JSON.parse(readFileSync(path,"utf8"));
  assert.equal(c.name,"offsyllabus-workflow");
  assert.equal(c.main,"cloudflare/worker.ts");
  assert.ok(existsSync(c.main));
  assert.equal(c.assets.binding,"ASSETS");
  assert.ok(existsSync(c.assets.directory+"/index.html"));
  assert.ok(c.assets.run_worker_first.includes("/api/*"));
  assert.equal(c.d1_databases[0].binding,"DB");
  assert.equal(c.d1_databases[0].database_id,id);
  console.log("Cloudflare deployment configuration smoke test passed (dummy DB ID; no network calls).");
}finally{rmSync(path,{force:true})}
