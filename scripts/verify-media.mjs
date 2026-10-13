import {readFile,stat} from "node:fs/promises";
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {curriculum} from "./load-course-source.mjs";
const ts=(await import("typescript")).default;
const source=ts.transpileModule(await readFile("lib/learning/media-validation.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {validPublishedMetadata}=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const workshops=JSON.parse(await readFile("lib/paths/metadata.json","utf8"));
const knownModules=new Set([...curriculum.modules.map(m=>m.id),...workshops.map(m=>m.id)]);
const knownLessons=new Set([...curriculum.courseLessons.map(l=>l.id),...workshops.map(m=>m.id)]);
const media=JSON.parse(await readFile("lib/learning/media.json","utf8"));
const knownSkills=new Set(["python","cybersecurity","web","data-analysis","data-science","ai","cloud","sql","design","gis"]);
const ids=new Set(),placements=new Set();
async function asset(path,extensions){
 assert.equal(typeof path,"string","Media asset needs a path");
 assert.match(path,/^\/media\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+$/,"Use a local /media/ asset with a safe filename");
 assert.ok(extensions.some(ext=>path.endsWith(ext)),"Unexpected media format: "+path);
 const file=resolve("public",path.slice(1));assert.ok((await stat(file)).size>0,"Empty media asset: "+path);return file;
}
for(const item of media){
 assert.ok(item.id&&!ids.has(item.id),"Duplicate or missing video id");ids.add(item.id);
 assert.ok(typeof item.title==="string"&&item.title.trim(),"Missing video title");
 const p=item.placement;assert.ok(p&&["skill","lesson","module"].includes(p.kind),"Invalid placement");
 assert.ok(p.kind==="skill"?knownSkills.has(p.id):p.kind==="module"?knownModules.has(p.id):knownLessons.has(p.id),"Unknown lesson or skill");
 const key=p.kind+":"+p.id;assert.ok(!placements.has(key),"Only one walkthrough per placement");placements.add(key);
 if(item.status==="planned"){assert.ok(item.brief&&item.targetMinutes>0);continue}
 assert.equal(item.status,"published","Unknown publication state");
 assert.ok(validPublishedMetadata(item),"Invalid published media metadata: "+item.id);
 if(item.src)await asset(item.src,[".mp4",".webm"]);if(item.poster)await asset(item.poster,[".png",".jpg",".webp"]);
 assert.ok(Number.isFinite(item.durationSeconds)&&item.durationSeconds>0,"Duration required");
 assert.ok(typeof item.transcript==="string"&&item.transcript.trim().length>80,"Full teaching transcript required");
 assert.match(item.reviewedOn,/^\d{4}-\d{2}-\d{2}$/,"Review date required");
 assert.ok(Number.isFinite(Date.parse(item.reviewedOn))&&Date.parse(item.reviewedOn)<=Date.now(),"Invalid review date");
 assert.ok(Array.isArray(item.captions)&&item.captions.length>0,"At least one caption track required");
 for(const caption of item.captions){
  assert.match(caption.language,/^[a-z]{2,3}(?:-[a-zA-Z0-9]+)*$/);assert.ok(caption.label?.trim());
  const vtt=await readFile(await asset(caption.src,[".vtt"]),"utf8");
  assert.match(vtt,/^WEBVTT(?:\s|$)/,"Caption file needs a WEBVTT header");assert.match(vtt,/\d{2}:\d{2}\.\d{3}\s+-->\s+(?:\d{2}:)?\d{2}:\d{2}\.\d{3}/,"Caption timings required");
 }
}
console.log(`Media preflight passed: ${media.filter(v=>v.status==="published").length} published, ${media.filter(v=>v.status==="planned").length} planned. Planned records are not playable lessons.`);
