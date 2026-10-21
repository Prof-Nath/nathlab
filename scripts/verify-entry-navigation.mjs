import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Render the actual landing component. Replace imported presentation
// dependencies; link elements and hrefs remain the production implementation.
let landing = await readFile('app/public-landing.tsx', 'utf8');
assert.ok(!landing.includes("from 'next/link'"), 'Primary entry links must not depend on the broken client router');
landing = landing.replace(/^import .*;\n/gm, '');
const symbols = ['ArrowRight','ArrowUpRight','BookOpen','Braces','Code2','Compass','Layers3','Palette','ShieldCheck','Sparkles'];
const source = `const React=__React; const Image=p=>React.createElement('img',p); const SkillArtwork=p=>React.createElement('img',{'data-skill-artwork':p.skill}); const SupportContacts=()=>null; const {${symbols.join(',')}}=__icons; const brand=__brand; const relatedApps=__related; const skills=__skills;\n${landing}`;
const js = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
new Function('exports','__React','__icons','__brand','__related','__skills',js)(exports,React,Object.fromEntries(symbols.map(s=>[s,()=>React.createElement('svg')])),{name:'Temporary brand',parent:'THE BLUES',assistant:'Nath AI'},{opportunityChecker:'https://opportunity.example.test'},['python','cybersecurity','ai','web','design'].map(id=>({id,name:id,intro:'Skill introduction'})));
const html = renderToStaticMarkup(React.createElement(exports.PublicLanding));
const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>({attrs:m[1],label:m[2].replace(/<[^>]+>/g,'').trim()}));
assert.equal(anchors.filter(a=>a.label==='Get started').length,3);
for(const a of anchors.filter(a=>a.label==='Get started')) {
  assert.match(a.attrs,/href="\/get-started"/);
  assert.match(a.attrs,/target="_top"/);
}
for(const a of anchors.filter(a=>a.label==='Sign in')) assert.match(a.attrs,/href="\/signin-with-chatgpt\?return_to=%2Fget-started"/);
for(const a of anchors.filter(a=>a.label==='Explore skills')) assert.match(a.attrs,/href="\/explore"/);
for(const path of ['/start','/billing','/feedback','/partners#sponsor','/partners#partner','/learn?sample=1']) assert.ok(anchors.some(a=>a.attrs.includes(`href="${path}"`)),path);

const require=createRequire(import.meta.url), wranglerRequire=createRequire(require.resolve('wrangler/package.json'));
const { Miniflare }=wranglerRequire('miniflare');
const files=(await readdir('dist/server',{recursive:true})).filter(p=>/\.m?js$/.test(p)&&p!=='index.js');
const mf=new Miniflare({modulesRoot:resolve('dist/server'),modules:['index.js',...files].map(path=>({type:'ESModule',path:resolve('dist/server',path)})),compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],cf:false});
const root='https://entry.test';
const user=id=>({'oai-authenticated-user-id':id,'oai-authenticated-user-email':`${id}@example.test`});
async function destination(headers={},query='') {
  const r=await mf.dispatchFetch(root+'/get-started'+query,{headers,redirect:'manual'});
  assert.equal(r.status,303);
  assert.match(r.headers.get('cache-control'),/private, no-store/);
  return r.headers.get('location');
}
try {
  // Anonymous entry must reach dispatch auth even before database initialization.
  assert.equal(await destination(),'/signin-with-chatgpt?return_to=%2Fget-started');
  assert.equal(await destination({},'?return_to=https://evil.test'),'/signin-with-chatgpt?return_to=%2Fget-started');
  const db=await mf.getD1Database('DB');
  for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort()) for(const sql of (await readFile('drizzle/'+file,'utf8')).split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean)) await db.prepare(sql).run();
  assert.equal(await destination(user('new-learner')),'/welcome');
  await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind('named-learner','named@example.test','Ada','2026-10-13','2026-10-13').run();
  assert.equal(await destination(user('named-learner')),'/explore');
  for(const skill of ['python','cybersecurity','ai','web','design']) {
    await db.prepare('INSERT INTO learning_state(user_id,primary_skill,updated_at) VALUES(?,?,?)').bind(`focused-${skill}`,skill,'2026-10-13').run();
    assert.equal(await destination(user(`focused-${skill}`)),'/dashboard');
  }
  // Forged selectors cannot redirect a fresh user as if they owned another account.
  assert.equal(await destination(user('new-learner'),'?userId=focused-python&primarySkill=python'),'/welcome');
  await db.prepare('INSERT INTO learning_state(user_id,primary_skill,updated_at) VALUES(?,?,?)').bind('named-learner','invalid-skill','2026-10-13').run();
  assert.equal(await destination(user('named-learner')),'/explore');
  const counts=async()=>Promise.all(['profiles','learning_state','lesson_progress','learning_rewards','project_submissions'].map(t=>db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first()));
  for (const headers of [{}, user('focused-python')]) {
    const response=await mf.dispatchFetch(root+'/',{headers});
    assert.equal(response.status,200);
    const body=await response.text();
    for(const text of ['Learn the skill.','how-it-works','id="skills"','id="projects"','id="about"','id="faq"','id="contact"','LEARN → BUILD → PROVE → CONNECT → GROW','THE BLUES']) assert.ok(body.includes(text),text+' must be present in root server output');
    assert.ok(!body.includes('Loading your learning space…'),'Landing does not wait for account fetch');
  }
  const before=await counts();
  await destination(user('named-learner')); await destination(user('focused-python')); await destination(user('new-learner'));
  assert.deepEqual(await counts(),before,'Entry navigation must not create profiles or change learning/evidence records');
  for(const path of ['/dashboard','/welcome','/explore','/start','/billing','/partners','/feedback','/learn?sample=1']) {
    const r=await mf.dispatchFetch(root+path); assert.equal(r.status,200,path); await r.text();
  }
  console.log('Entry navigation passed: native landing links, dispatch sign-in return, fresh/profile/focused routing across five tracks, no account-query bypass, private no-store redirects, no writes and seven destination renders.');
} finally { await mf.dispose(); }
