import {labs} from '@/lib/labs/catalog';
import {LabWorkspace} from './lab-workspace';
export default async function Labs({searchParams}:{searchParams:Promise<{lab?:string}>}){
 const {lab}=await searchParams;
 return <LabWorkspace initialId={labs.some(l=>l.id===lab)?lab!:labs[0].id}/>;
}
