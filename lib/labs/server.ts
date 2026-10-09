import {database} from '@/lib/server';
import {pathFor} from '@/lib/paths/catalog';
import type {Lab} from './catalog';
export async function labAccess(uid:string,lab:Lab){
 const db=database();const [focus,progress]=await Promise.all([db.prepare('SELECT primary_skill FROM learning_state WHERE user_id=?').bind(uid).first(),db.prepare('SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL').bind(uid).all()]);
 const modules=pathFor(lab.skill),index=modules.findIndex(m=>m.id===lab.prerequisite),completed=new Set(progress.results.map(p=>p.lesson_id));
 return index>=0&&focus?.primary_skill===lab.skill&&modules.slice(0,index+1).every(m=>completed.has(m.id));
}
