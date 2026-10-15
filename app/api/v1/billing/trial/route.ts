import {identity,json,sameOrigin} from '@/lib/server';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'Request origin was not accepted.'},403);
 if(!await identity())return json({error:'Sign in to view your plan.'},401);
 return json({error:'Introductory trials are not active. No trial, payment authorization or renewal was created.'},503);
}
