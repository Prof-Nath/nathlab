// Development middleware only. Never imported by an application route.
export const localProfiles = {
 owner:{userId:'local_seedy',email:'seedy@sites.test',name:'Local owner'},
 'learner-a':{userId:'local_learner_a',email:'learner-a@sites.test',name:'Local learner A'},
 'learner-b':{userId:'local_learner_b',email:'learner-b@sites.test',name:'Local learner B'},
} as const;
export function localProfile(cookie:string,learnersEnabled:boolean){
 if(cookie==='1'||cookie==='owner')return localProfiles.owner;
 if(learnersEnabled&&(cookie==='learner-a'||cookie==='learner-b'))return localProfiles[cookie];
 return null;
}
