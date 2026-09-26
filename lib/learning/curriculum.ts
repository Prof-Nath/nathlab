import {lessons as foundations,type Lesson} from "./module1-lessons";
import foundationContent from "../../app/learn/enrichment.json";
import foundationDrills from "../../public/drills/module1.json";
import repetition from "./module2.json";
import repetitionDrills from "../../public/drills/module2.json";
export type Enrichment={sections:{title:string;paragraphs:string[]}[];examples:{title:string;code:string;output:string;walk:string[]}[];mistakes:string[];guided:{task:string;hints:string[];solution:string;output:string;inputs?:string[]};assignment:string;rubric:string[];checks:{prompt:string;code?:string;answer:string;hint:string;why:string}[];sources:string[][]};
export type DrillCase={label:string;setup:Record<string,unknown>;inputs:string[];expected:string;variables?:Record<string,{type:string;value:unknown}>};
export type CodingDrill={id:string;title:string;brief:string;starter:string;hints:string[];cases:DrillCase[]};
export type CourseLesson={id:string;skillId:string;moduleId:string;prerequisites:string[];preview:boolean;lesson:Lesson;content:Enrichment;drill:CodingDrill};
export type CourseModule={id:string;skillId:string;title:string;summary:string;projectTitle:string;projectLessonId:string;lessons:CourseLesson[]};
const foundationId=(i:number)=>"python-foundations-1-"+(i+1);
export const modules:CourseModule[]=[
 {id:"python-foundations-1",skillId:"python",title:"Foundations",summary:"Values, types, input and decisions, brought together in a small program.",projectTitle:"A fictional lab admission checker",projectLessonId:foundationId(5),lessons:foundations.map((lesson,i)=>({id:foundationId(i),skillId:"python",moduleId:"python-foundations-1",prerequisites:i?[foundationId(i-1)]:[],preview:i===0,lesson,content:foundationContent[i],drill:foundationDrills[i]}))},
 {id:"python-repetition-2",skillId:"python",title:"Loops and repetition",summary:"Repeat work, trace changing values and build a program that accepts several entries.",projectTitle:"A simple expense tracker",projectLessonId:"python-repetition-2-project",lessons:repetition.map(item=>({id:item.id,skillId:"python",moduleId:"python-repetition-2",prerequisites:item.prerequisites,preview:false,lesson:item.lesson,content:item.content,drill:repetitionDrills.find(d=>d.id===item.drillId)!}))}
];
export const courseLessons=modules.flatMap(module=>module.lessons);
export const lessons=courseLessons.map(item=>item.lesson);
export const lessonId=(index:number)=>courseLessons[index]?.id||"";
export const lessonIndex=(id:string)=>courseLessons.findIndex(item=>item.id===id);
export const lessonById=(id:string)=>courseLessons.find(item=>item.id===id);
export const moduleFor=(index:number)=>modules.find(module=>module.id===courseLessons[index]?.moduleId)!;
export const requiredMask=(index:number)=>(1<<courseLessons[index].content.checks.length)-1;
export const modulesFor=(skillId:string)=>modules.filter(module=>module.skillId===skillId);
