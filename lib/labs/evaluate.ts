import {parseLabArtifact,type Lab} from './catalog';
// Server-only expected evidence. This module is not imported by learner components.
const expected:Record<string,string[]>={
 'lab-cyber-auth':['e2','e3','e4'],
 'lab-cyber-http':['h2','h3'],
 'lab-cyber-phishing':['p1','p2','p3'],
};
export function evaluateLab(lab:Lab,source:string){
 const draft=parseLabArtifact(source);
 const wanted=expected[lab.id]??lab.options.map(o=>o.id);
 const checks=[
 {label:lab.skill==='cybersecurity'?'Selected evidence matches the scenario requirements':'All requested rubric areas are identified',passed:!!draft&&draft.selections.length===wanted.length&&wanted.every(id=>draft.selections.includes(id))},
 {label:'Requested artifact is present (at least 120 characters)',passed:!!draft&&draft.artifact.trim().length>=120},
 {label:'Evidence and uncertainty are explained (at least 80 characters)',passed:!!draft&&draft.analysis.trim().length>=80},
 {label:'A next step and test plan are documented (at least 80 characters)',passed:!!draft&&draft.nextStep.trim().length>=80},
 ];
 if(lab.structured){let valid=false;try{const v=JSON.parse(draft?.sampleOutput??'');valid=!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===1&&Array.isArray(v.tasks)&&v.tasks.length>0&&v.tasks.length<=20&&v.tasks.every((t:Record<string,unknown>)=>t&&typeof t==='object'&&!Array.isArray(t)&&Object.keys(t).length===2&&typeof t.title==='string'&&t.title.trim().length>0&&Number.isInteger(t.minutes)&&Number(t.minutes)>0);}catch{}checks.push({label:'Sample output matches the defined JSON task schema',passed:valid});}
 return {checks,passed:checks.every(c=>c.passed),scope:'Deterministic evidence/schema and completeness checks only. Reasoning, prompt quality and practical competence require owner review. No live AI model was called.'};
}
