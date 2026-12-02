import {writeFileSync,existsSync} from "node:fs";
const id=process.env.WORKSPACE_D1_ID || '43a429e9-8fad-4b4c-939b-158415cd85aa';
// Verified existing offsyllabus-db UUID, not a secret. Build variable can override it.
if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw new Error("Set WORKSPACE_D1_ID to the verified UUID of the existing offsyllabus-db. No new database will be created.");
if(!existsSync("dist/index.html"))throw new Error("Run npm run build first; dist/index.html is missing.");
writeFileSync("wrangler.generated.json",JSON.stringify({name:"offsyllabus-workflow",main:"cloudflare/worker.ts",compatibility_date:"2026-11-29",assets:{directory:"./dist",binding:"ASSETS",not_found_handling:"single-page-application",run_worker_first:["/api","/api/*"]},d1_databases:[{binding:"DB",database_name:"offsyllabus-db",database_id:id}]},null,2)+"\n");
