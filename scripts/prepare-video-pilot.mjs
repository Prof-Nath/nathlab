import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Original, reproducible recording artwork. This does not render or publish a video.
const root='docs/video-pilot/variables-kit';
const pilot=JSON.parse(await readFile('docs/video-pilot/pilot-scripts.json','utf8')).pilots.find(p=>p.id==='python-values');
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text=(x,y,s,size=48,color='#f1f5f9',mono=false)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-family="${mono?'monospace':'sans-serif'}">${xml(s)}</text>`;
const code=(lines,y=330)=>lines.map((s,i)=>text(110,y+i*92,s,64,'#f1f5f9',true)).join('');
const box=(x,y,w,label,value)=>`<rect x="${x}" y="${y}" width="${w}" height="170" rx="22" fill="#17233a" stroke="#67e8f9" stroke-width="3"/>${text(x+30,y+58,label,42)}${text(x+30,y+130,value,56,'#67e8f9',true)}`;
const arrow=(x,y,x2,y2)=>`<path d="M${x} ${y} L${x2} ${y2}" fill="none" stroke="#67e8f9" stroke-width="6" marker-end="url(#arrow)"/>`;
const visuals=[
 box(110,320,750,'Before another item arrives','4 items')+box(1060,320,750,'After another item arrives','5 items')+arrow(875,400,1020,400)+text(110,650,'Keep the earlier count. Update the current count.',52)+text(110,760,'Prediction first. Execution second.',52),
 code(['counter = 4'])+box(110,510,520,'Name','counter')+box(1090,510,520,'Integer value','4')+arrow(670,590,1040,590)+text(110,830,'Evaluate the right side, then bind the left name.',52),
 code(['counter = 4','original = counter'],285)+box(110,520,720,'Names','counter, original')+box(1200,520,520,'Integer value','4')+arrow(870,600,1150,600)+text(110,840,'Predict: will both names follow a new assignment?',50),
 code(['counter = counter + 1'],285)+box(110,490,720,'Earlier reference','original → 4')+box(1000,490,810,'Rebound name','counter → 5')+text(110,800,'1. Evaluate 4 + 1.   2. Rebind only counter.',52),
 code(pilot.demos[0].source.split('\n'),285)+box(1220,430,590,'Output, in order','4   then   5'),
 code(['counter = 7','original = counter','counter = counter + 1','print(original)','print(counter)'],285)+box(1220,430,590,'Output, in order','7   then   8'),
 text(110,330,'Now read the actual Practice brief.',64)+text(110,470,'Use its supplied starting_count and stated increase.',50)+text(110,595,'Do not copy the demonstration numbers.',52)+text(110,720,'Run investigates one case. Check drill tests all cases.',50),
 text(110,320,'1. Which expression was evaluated?',58)+text(110,455,'2. Which name was rebound?',58)+text(110,590,'3. Which earlier reference stayed unchanged?',58)+text(110,800,'Next: connect values with their data types.',52),
];
await mkdir(root,{recursive:true});
const files=[];
for(let i=0;i<pilot.scenes.length;i++){
 const scene=pilot.scenes[i],name=`scene-${String(i+1).padStart(2,'0')}.svg`,title=xml(scene.title);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">${xml(scene.visual)} ${xml(scene.narration)}</desc><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#67e8f9"/></marker></defs><rect width="1920" height="1080" fill="#07101f"/>${text(110,100,'THE BLUES · PYTHON · ADDITIONAL WORKED EXAMPLE',34,'#67e8f9')}${text(110,200,scene.title,64)}${visuals[i]}${text(110,1000,`Scene ${i+1} of 8 · Conceptual relationships, not physical memory`,32,'#94a3b8')}</svg>\n`;
 await writeFile(`${root}/${name}`,svg);files.push({path:name,sha256:createHash('sha256').update(svg).digest('hex')});
}
await writeFile(`${root}/demo.py`,pilot.demos[0].source+'\n');
await writeFile(`${root}/demo.expected.txt`,pilot.demos[0].expectedOutput);
const vtt=await readFile('docs/video-pilot/variables.draft.vtt','utf8');
const cues=[...vtt.matchAll(/\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3}\n([^\n]+(?:\n[^\n]+)*)/g)].map((m,i)=>({id:i+1,start:null,end:null,text:m[1]}));
await writeFile(`${root}/caption-timings.template.json`,JSON.stringify({status:'unrecorded',durationSeconds:null,cues},null,2)+'\n');
await writeFile(`${root}/asset-manifest.json`,JSON.stringify({pilotId:pilot.id,status:'recording-artwork-only',placement:{kind:'lesson',id:pilot.lessonIds[0]},artwork:'Original vector shapes and teaching text; no external images, music or font files.',narration:'Not recorded. Rights and consent for the actual voice must be recorded before release.',files},null,2)+'\n');
console.log('Prepared eight original SVG scenes, executable demo, untimed caption template and asset manifest. No video/audio produced or published.');
