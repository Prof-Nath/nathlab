export type DesignIssue = { id: string; observation: string; taskImpact: string; priority: "critical"|"high"|"medium" };
export type DesignCase = { title: string; context: string; evidence: string; prototypeType?: "form"|"recording"|"navigation"|"dashboard"; issues: DesignIssue[]; crossTrack?: {skill:string;module:string;brief:string} };
export type DesignArtifact = { version: 1; title: string; emailLabel: string; action: string; foreground: string; background: string; spacing: number; errorText: string; selectedIssues: string[]; rationale: string; flow: string; testPlan: string; notes: string };
export function designArtifact(source: string): DesignArtifact {
  const base:DesignArtifact={version:1,title:"Student application",emailLabel:"Email address",action:"Review application",foreground:"#475569",background:"#ffffff",spacing:16,errorText:"Enter an email address such as name@example.test",selectedIssues:[],rationale:"",flow:"",testPlan:"",notes:source};
  try{const data=JSON.parse(source);if(data.version!==1||data.kind!=="design-artifact")return base;
    return {...base,...Object.fromEntries(["title","emailLabel","action","foreground","background","errorText","rationale","flow","testPlan","notes"].filter(key=>typeof data[key]==="string").map(key=>[key,data[key]])),spacing:[8,16,24].includes(data.spacing)?data.spacing:16,selectedIssues:Array.isArray(data.selectedIssues)?data.selectedIssues.filter((id:unknown)=>typeof id==="string").slice(0,12):[]};
  }catch{return base}
}
export function serializeDesign(artifact:DesignArtifact){return JSON.stringify({kind:"design-artifact",...artifact},null,2)}
export function contrastRatio(foreground:string,background:string){
  const luminance=(hex:string)=>{
    if(!/^#[0-9a-f]{6}$/i.test(hex))return null;
    const rgb=[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
  };
  const a=luminance(foreground),b=luminance(background);return a===null||b===null?null:(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
export function critiqueFeedback(artifact:DesignArtifact,caseFile:DesignCase){
  return [
    {label:"Identify every supplied issue and trace its task impact",passed:caseFile.issues.every(issue=>artifact.selectedIssues.includes(issue.id))},
    {label:"Explain a prioritized change with evidence and trade-offs (at least 80 characters)",passed:artifact.rationale.trim().length>=80},
    {label:"Specify a normal flow and recovery branch (at least 60 characters)",passed:artifact.flow.trim().length>=60},
    {label:"Record success, assistance, consent and a comparable retest (at least 80 characters)",passed:artifact.testPlan.trim().length>=80},
  ];
}
