import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from "node:url";
import {resolve} from 'node:path';
// Accept actual measured cues only; never promotes draft/rehearsal times.
export function timedVtt(input){
 if(input.status!=='timed-against-recording'||!Number.isFinite(input.durationSeconds)||input.durationSeconds<=0||!Array.isArray(input.cues)||!input.cues.length)throw Error('Supply the actual duration, measured cues and status timed-against-recording.');
 const stamp=t=>{const ms=Math.round(t*1000);return `${String(Math.floor(ms/3600000)).padStart(2,'0')}:${String(Math.floor(ms/60000)%60).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}.${String(ms%1000).padStart(3,'0')}`};
 let last=0;const blocks=input.cues.map((c,i)=>{
  if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<last||c.end<=c.start||c.end>input.durationSeconds||Math.round(c.start*1000)>=Math.round(c.end*1000)||typeof c.text!=='string'||!c.text.trim()||/-->|<|>|\r|\n\n/.test(c.text))throw Error(`Invalid measured caption cue ${i+1}.`);
  last=c.end;return `${i+1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text.trim()}`;
 });return 'WEBVTT\n\n'+blocks.join('\n\n')+'\n';
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
 const [input,output]=process.argv.slice(2);if(!input||!output||resolve(input)===resolve(output))throw Error('Usage: node scripts/retime-pilot-captions.mjs measured-timings.json new-caption-file.vtt');
 const vtt=timedVtt(JSON.parse(await readFile(input,'utf8')));await writeFile(output,vtt,{flag:'wx'});console.log('Measured caption file written. Human synchronization, audio and rights review are still required.');
}
