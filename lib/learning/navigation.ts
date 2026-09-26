import {lessonId,courseLessons,lessonIndex} from "./curriculum";
import type {LearningData} from "./types";
export function lessonStatus(data:LearningData|null,index:number){
 const row=data?.progress.find(p=>p.lesson_id===lessonId(index));
 const lesson=courseLessons[index];
 const focused=data?.signedIn&&data?.state?.primary_skill===lesson?.skillId;
 const unlocked=!!lesson&&(lesson.preview||!!focused&&lesson.prerequisites.every(id=>data?.progress.some(p=>p.lesson_id===id&&p.completed_at)));
 return {row,unlocked,complete:!!row?.completed_at};
}
export function lessonLink(index:number,step:"learn"|"practice"|"checkpoint"="learn"){
 return "/learn?lessonId="+encodeURIComponent(lessonId(index))+"&step="+step;
}
export function resumeIndex(data:LearningData|null){
 const saved=data?.state?.resume_lesson_id;
 const index=saved?lessonIndex(saved):data?.state?.resume_lesson??0;
 if(index>=0&&lessonStatus(data,index).complete&&lessonStatus(data,index+1).unlocked)return index+1;
 return index>=0&&lessonStatus(data,index).unlocked?index:courseLessons.findIndex((_,i)=>lessonStatus(data,i).unlocked&&!lessonStatus(data,i).complete);
}
