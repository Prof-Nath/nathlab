import {json} from '@/lib/server';
export const dynamic='force-dynamic';
// Deliberately fail closed until an approved adapter, verified account and credentials are configured.
export async function POST(){return json({error:'Payment processing is disabled. No subscription event was accepted.'},503);}
