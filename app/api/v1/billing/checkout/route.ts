import {identity,json,sameOrigin} from '@/lib/server';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'Request origin was not accepted.'},403);
 if(!await identity())return json({error:'Sign in to view your plan.'},401);
 return json({error:'Pro subscriptions are being prepared. Payments are not active. No checkout was created and no money can be charged.'},503);
}
