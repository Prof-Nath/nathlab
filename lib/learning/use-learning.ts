"use client";
import {useCallback,useEffect,useState} from "react";
import type {LearningData} from "./types";
export function useLearning(){
 const [data,setData]=useState<LearningData|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const reload=useCallback(async()=>{setLoading(true);try{const r=await fetch("/api/v1/learning");const v=await r.json() as LearningData & {error?:string};if(!r.ok)throw new Error(v.error);setData(v);setError("")}catch(e){setError(e instanceof Error?e.message:"Could not load learning progress.")}finally{setLoading(false)}},[]);
 useEffect(()=>{void reload()},[reload]);
 const mutate=useCallback(async(body:Record<string,unknown>)=>{
  const r=await fetch("/api/v1/learning",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const v=await r.json() as LearningData & {error?:string};if(!r.ok)throw new Error(v.error||"Could not save. Please retry.");
  setData(v);return v as LearningData;
 },[]);
 return {data,error,loading,reload,mutate};
}
