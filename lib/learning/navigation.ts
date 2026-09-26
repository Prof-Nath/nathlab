import {lessonId} from "./catalog";
import type {LearningData} from "./types";
export function lessonStatus(data:LearningData|null,index:number){
 const row=data?.progress.find(p=>p.lesson_id===lessonId(index));
 const focused=data?.state?.primary_skill==="python";
 const unlocked=index===0||!!focused&&!!data?.progress.some(p=>p.lesson_id===lessonId(index-1)&&p.completed_at);
 return {row,unlocked,complete:!!row?.completed_at};
}
export function lessonLink(index:number,step:"learn"|"practice"|"checkpoint"="learn"){
 return "/learn?lesson="+index+"&step="+step;
}
