import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {sourceModule} from './load-course-source.mjs';
import {localAcceptance,localSnapshot,acceptanceRoot,localDatabaseId} from './local-acceptance.mjs';

const {sites}=await sourceModule('build/sites-vite-plugin.ts');
function middleware(options){let fn;const plugin=sites(options);plugin.configureServer({middlewares:{use(value){fn=value}},config:{server:{},logger:{info(){}}}});return fn;}
function request(fn,url,cookie='',extra={},address='127.0.0.1'){
 const req={url,method:'GET',socket:{remoteAddress:address},headers:{host:'127.0.0.1:5173',...extra,...(cookie?{cookie}:{})},rawHeaders:[]};
 const response={statusCode:200,headers:{},setHeader(key,value){this.headers[key.toLowerCase()]=value},end(){this.ended=true}};
 let next=false;fn(req,response,()=>{next=true});return{req,response,next};
}
const fn=middleware({mockAuth:true,localLearners:true});
assert.equal(middleware({mockAuth:false,localLearners:true}),undefined,'Hosted/managed mock auth installs no middleware');
for(const [profile,expected] of [['owner','local_seedy'],['learner-a','local_learner_a'],['learner-b','local_learner_b']]){
 const login=request(fn,'/signin-with-chatgpt?profile='+profile+'&return_to=%2Fmy-learning');assert.equal(login.response.statusCode,302);assert.equal(login.response.headers.location,'/my-learning');
 const cookie=login.response.headers['set-cookie'].split(';')[0];assert.ok(login.response.headers['set-cookie'].includes('HttpOnly; SameSite=Lax'));
 for(let visit=0;visit<2;visit++){const result=request(fn,'/api/v1/learning',cookie);assert.equal(result.req.headers['oai-authenticated-user-id'],expected);assert.equal(result.next,true);}
 const logout=request(fn,'/signout-with-chatgpt',cookie);assert.ok(logout.response.headers['set-cookie'].includes('Max-Age=0'));assert.equal(request(fn,'/profile').req.headers['oai-authenticated-user-id'],undefined);
}
assert.equal(request(fn,'/signin-with-chatgpt?profile=arbitrary-owner').response.statusCode,400);
assert.equal(request(middleware({mockAuth:true}),'/signin-with-chatgpt?profile=learner-a').response.statusCode,400,'Learner fixtures require explicit local acceptance mode');
assert.equal(request(fn,'/signin-with-chatgpt?return_to=https://outside.test').response.headers.location,'/');
assert.equal(request(fn,'/signin-with-chatgpt','',{origin:'https://outside.test'}).response.statusCode,403);
assert.equal(request(fn,'/signin-with-chatgpt','',{host:'example.test'}).response.statusCode,403);
assert.equal(request(fn,'/api/v1/owner/preview','',{'oai-authenticated-user-id':'forged-owner','oai-authenticated-user-email':'forged@example.test'}).req.headers['oai-authenticated-user-id'],undefined);
assert.equal(request(fn,'/profile','__sites_local_auth=learner-a; __sites_local_auth=owner').req.headers['oai-authenticated-user-id'],undefined);
assert.equal(request(fn,'/signin-with-chatgpt','',{},'192.0.2.1').response.statusCode,403);
assert.equal(request(fn,'/profile','__sites_local_auth=learner-a',{'oai-authenticated-user-id':'local_seedy'}).req.headers['oai-authenticated-user-id'],'local_learner_a');
const prefetch=request(fn,'/signin-with-chatgpt?profile=owner','',{purpose:'prefetch'});assert.equal(prefetch.response.statusCode,204);assert.equal(prefetch.response.headers['set-cookie'],undefined);

await localAcceptance('init');
const require=createRequire(import.meta.url),{Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const mf=new Miniflare({modules:true,script:'export default {}',d1Databases:{DB:localDatabaseId},d1Persist:resolve(acceptanceRoot,'.wrangler/state/v3/d1'),cf:false});
const uid='local_restore_'+randomUUID(),now=new Date().toISOString();
try{const db=await mf.getD1Database('DB');await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind(uid,'fixture@sites.test',"Ọlá's local fixture",now,now).run();await db.prepare('INSERT INTO project_drafts(user_id,module_id,content,revision,updated_at) VALUES(?,?,?,?,?)').bind(uid,'python-repetition-2',JSON.stringify({code:'print("fictional")\n',repository:'',readme:"Only test data: Ọlá's journal",tests:'Expected\nActual',reflection:'Local fixture only'}),3,now).run();
await db.prepare('INSERT INTO learning_state(user_id,primary_skill,resume_lesson_id,updated_at) VALUES(?,?,?,?)').bind(uid,'python','python-start-hello',now).run();
await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,draft,revision,reasoning_mask,drill_passed,completed_at,updated_at,source) VALUES(?,?,?,?,?,?,?,?,?)').bind(uid,'python-start-hello','print("Hello")',3,1,1,now,now,'practice').run();
await db.prepare('INSERT INTO learning_rewards(user_id,activity_id,points,created_at) VALUES(?,?,?,?)').bind(uid,'python-start-hello',50,now).run();
await db.prepare('INSERT INTO module_assessments(user_id,module_id,variant,learner_name,passed_mask,attempts,draft,revision,completed_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(uid,'python-foundations-1',0,'Synthetic learner',31,2,'print("saved assessment")',4,now,now).run();
await db.prepare('INSERT INTO project_submissions(id,user_id,module_id,content,rubric,status,feedback,review_checks,review_id,reviewed_at,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(randomUUID(),uid,'python-start',JSON.stringify({code:'print("Hello")',readme:'Synthetic project',tests:'Expected/actual',reflection:'Learning review'}),'["Explain output"]','approved','Synthetic review','[true]',randomUUID(),now,now).run();
}finally{await mf.dispose();}
const before=await localSnapshot(acceptanceRoot);assert.ok(before.tables.some(t=>t.name==='project_drafts'&&t.rows.some(row=>row.includes(uid))));
const receipt=await localAcceptance('backup');assert.ok(receipt.localOnly&&receipt.size>0);
const restored=await localAcceptance('restore-check');assert.ok(restored.verified&&restored.foreignKeyViolations===0);assert.ok(restored.target.includes('/restores/'));
assert.deepEqual(await localSnapshot(acceptanceRoot),before,'Isolated restore cannot change original local data');
const restoredMF=new Miniflare({modules:true,script:'export default {}',d1Databases:{DB:localDatabaseId},d1Persist:resolve(restored.target,'.wrangler/state/v3/d1'),cf:false});
try{const db=await restoredMF.getD1Database('DB');await assert.rejects(db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind(uid,'duplicate@sites.test','Duplicate',now,now).run(),/UNIQUE/);}finally{await restoredMF.dispose();}

const path=resolve(acceptanceRoot,'backups/latest.json');const original=await readFile(path,'utf8');
try{await writeFile(path,JSON.stringify({...receipt,sha256:'tampered'}));await assert.rejects(localAcceptance('restore-check'),/checksum/);}finally{await writeFile(path,original);}
await assert.rejects(localAcceptance('--remote'),/Use init/);
console.log('Local acceptance passed: three predefined development identities, cookie return/logout behavior, forged identity stripping, loopback/origin/redirect boundaries, opt-in fixture mode, idempotent local migrations, Unicode/newline project export and isolated restore across all local tables, checksum rejection and unchanged source database. Middleware/CLI checks only; no browser, OAuth, production backup or real accounts.');
