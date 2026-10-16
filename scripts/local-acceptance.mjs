import {spawnSync,spawn} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,access} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readExecutionProfile} from './execution-profile.mjs';

export const projectRoot=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const acceptanceRoot=resolve(projectRoot,'.sites-runtime/local-acceptance');
export const localDatabaseId='00000000-0000-4000-8000-000000000000';
export const acceptanceConfig={name:'nathlab-local-acceptance',compatibility_date:'2026-05-15',d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:localDatabaseId,migrations_dir:resolve(projectRoot,'drizzle')}]};
const configPath=resolve(acceptanceRoot,'wrangler.json');
const wrangler=resolve(projectRoot,'node_modules/wrangler/bin/wrangler.js');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const exists=async file=>{try{await access(file);return true}catch{return false}};
function localCommand(config,args){
 if(args.includes('--remote')||!args.includes('--local'))throw Error('Local-only operation required.');
 const result=spawnSync(process.execPath,[wrangler,...args,'--config',config],{cwd:projectRoot,encoding:'utf8',env:{...process.env,CLOUDFLARE_CF_FETCH_ENABLED:'false',WRANGLER_SEND_METRICS:'false',CI:'true'}});
 if(result.status!==0)throw Error(result.stderr||result.stdout||'Local D1 operation failed.');
 return result.stdout;
}
async function checkedConfig(){
 const actual=JSON.parse(await readFile(configPath,'utf8'));
 if(JSON.stringify(actual)!==JSON.stringify(acceptanceConfig))throw Error('Local configuration changed. Preserve the directory and use a fresh checkout; no database was changed.');
}
export async function localSnapshot(directory){
 const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
 const mf=new Miniflare({modules:true,script:'export default {}',d1Databases:{DB:localDatabaseId},d1Persist:resolve(directory,'.wrangler/state/v3/d1'),cf:false});
 try{
  const db=await mf.getD1Database('DB');
  const names=(await db.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all()).results;
  const tables=[];
  for(const row of names){const rows=(await db.prepare('SELECT * FROM "'+String(row.name).replaceAll('"','""')+'"').all()).results;tables.push({name:row.name,schema:row.sql,count:rows.length,rows:rows.map(r=>JSON.stringify(r)).sort()});}
  const foreignKeys=(await db.prepare('PRAGMA foreign_key_check').all()).results;
  const objects=(await db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE type IN ('index','trigger') AND sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY type,name").all()).results;
  return {tables,objects,foreignKeys};
 }finally{await mf.dispose();}
}
export async function localAcceptance(action){
 if(action==='init'){
  await mkdir(acceptanceRoot,{recursive:true});
  if(await exists(configPath))await checkedConfig();else await writeFile(configPath,JSON.stringify(acceptanceConfig,null,2)+'\n',{flag:'wx'});
  console.log(localCommand(configPath,['d1','migrations','apply','DB','--local']));
  await writeFile(resolve(acceptanceRoot,'initialized.json'),JSON.stringify({localOnly:true,storage:resolve(acceptanceRoot,'.wrangler/state'),initializedAt:new Date().toISOString()}));
  console.log('Local schema ready. Production bindings and learner records were not accessed.');return;
 }
 await checkedConfig();
 if(!await exists(resolve(acceptanceRoot,'initialized.json')))throw Error('Run init first.');
 if(action==='start'){
  if(readExecutionProfile()!=='portable')throw Error('Start is for a fresh portable checkout. Managed preview requires its supported supervisor/browser; no server was started.');
  const child=spawn(process.execPath,[resolve(projectRoot,'scripts/run-framework.mjs'),'dev','--hostname','127.0.0.1'],{cwd:projectRoot,stdio:'inherit',env:{...process.env,NATHLAB_LOCAL_ACCEPTANCE:'1'}});
  await new Promise((done,reject)=>{child.on('error',reject);child.on('exit',code=>code===0?done():reject(Error('Local preview stopped with code '+code)))});return;
 }
 if(action==='backup'){
  const before=await localSnapshot(acceptanceRoot),tag=new Date().toISOString().replaceAll(/[:.]/g,'-')+'-'+randomUUID();
  const folder=resolve(acceptanceRoot,'backups');await mkdir(folder,{recursive:true});
  const filename=tag+'.sql',output=resolve(folder,filename);
  if(await exists(output))throw Error('Refusing to overwrite an export.');
  console.log(localCommand(configPath,['d1','export','DB','--local','--output',output]));
  const bytes=await readFile(output),after=await localSnapshot(acceptanceRoot);
  if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Local data changed during export. Stop the preview and repeat; export not marked verified.');
  const receipt={localOnly:true,file:filename,sha256:hash(bytes),size:bytes.length,createdAt:new Date().toISOString(),snapshotHash:hash(JSON.stringify(before))};
  await writeFile(output+'.json',JSON.stringify(receipt,null,2),{flag:'wx'});await writeFile(resolve(folder,'latest.json'),JSON.stringify(receipt,null,2));
  console.log('Local fixture export verified: '+output+' (not encrypted; keep synthetic data only).');return receipt;
 }
 if(action==='restore-check'){
  const receipt=JSON.parse(await readFile(resolve(acceptanceRoot,'backups/latest.json'),'utf8'));
  if(receipt.localOnly!==true||basename(receipt.file)!==receipt.file||!receipt.file.endsWith('.sql'))throw Error('Invalid local backup receipt.');
  const sql=resolve(acceptanceRoot,'backups',receipt.file),bytes=await readFile(sql);
  if(hash(bytes)!==receipt.sha256)throw Error('Export checksum mismatch. Nothing restored.');
  await mkdir(resolve(acceptanceRoot,'restores'),{recursive:true});
  const target=resolve(acceptanceRoot,'restores',randomUUID());await mkdir(target,{recursive:false});
  const targetConfig=resolve(target,'wrangler.json');await writeFile(targetConfig,JSON.stringify(acceptanceConfig),{flag:'wx'});
  localCommand(targetConfig,['d1','execute','DB','--local','--file',sql]);
  const restored=await localSnapshot(target);
  if(restored.foreignKeys.length||hash(JSON.stringify(restored))!==receipt.snapshotHash)throw Error('Isolated local restore differs from the export snapshot; source remains unchanged.');
  const report={localOnly:true,verified:true,sourceHash:receipt.sha256,target,tableCount:restored.tables.length,foreignKeyViolations:0,verifiedAt:new Date().toISOString()};
  await writeFile(resolve(target,'verification.json'),JSON.stringify(report,null,2),{flag:'wx'});
  console.log(JSON.stringify(report));return report;
 }
 throw Error('Use init, start, backup or restore-check. No remote or reset operation exists.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2);
 if(args.length!==1||!['init','start','backup','restore-check'].includes(args[0]))throw Error('Use exactly one local action: init | start | backup | restore-check.');
 await localAcceptance(args[0]);
}
