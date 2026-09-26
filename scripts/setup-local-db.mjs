import {mkdir,writeFile,readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {resolve} from "node:path";
const config=JSON.parse(await readFile("dist/server/wrangler.json","utf8"));
const binding=config.d1_databases?.find(d=>d.binding==="DB");
if(!binding)throw new Error("Run pnpm build first so the DB binding is available.");
await mkdir(".sites-runtime",{recursive:true});
await writeFile(".sites-runtime/local-db.json",JSON.stringify({
 name:"nathlab-local-db",compatibility_date:config.compatibility_date,
 d1_databases:[{...binding,migrations_dir:resolve("drizzle")}]
},null,2));
const result=spawnSync(process.execPath,[
 "--import","./scripts/sites-env.mjs","./node_modules/wrangler/bin/wrangler.js",
 "d1","migrations","apply","DB","--local","--config",".sites-runtime/local-db.json",
 "--persist-to",".wrangler/state"
],{stdio:"inherit"});
if(result.error)throw result.error;
process.exit(result.status??1);
