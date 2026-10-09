import {transition,type VerifiedEvent,type Subscription} from './policy';
// Internal controlled-test ledger. Not routed to production webhooks or browser callbacks.
// Live processing deliberately requires a later, approved provider implementation.
export async function applyTestEvent(db:D1Database,input:{id:string;userId:string;provider:string;reference:string;environment:'test';event:VerifiedEvent}){
 if(input.environment!=='test')throw Error('Live event processing is disabled');
 const id=input.provider+':test:'+input.id;
 const existing=await db.prepare('SELECT user_id FROM billing_events WHERE id=?').bind(id).first();
 if(existing){if(existing.user_id!==input.userId)throw Error('Event ownership mismatch');return 'duplicate';}
 const row=await db.prepare('SELECT * FROM billing_subscriptions WHERE user_id=? AND environment=\'test\' AND provider=? AND provider_reference=?').bind(input.userId,input.provider,input.reference).first();
 if(!row)throw Error('Unknown test subscription reference');
 const current:Subscription={state:row.state as Subscription['state'],periodEnd:row.period_end as string|null,cancelAtEnd:!!row.cancel_at_end,revision:Number(row.revision),updatedAt:String(row.updated_at)};
 const next=transition(current,input.event);if(next===current)return 'ignored';
 const result=await db.batch([
 db.prepare("INSERT OR IGNORE INTO billing_events(id,user_id,kind,environment,created_at) SELECT ?,?,?,'test',? FROM billing_subscriptions WHERE user_id=? AND revision=? AND environment='test'").bind(id,input.userId,input.event.kind,input.event.occurredAt,input.userId,current.revision),
 db.prepare("UPDATE billing_subscriptions SET state=?,period_end=?,cancel_at_end=?,revision=?,updated_at=? WHERE user_id=? AND revision=? AND environment='test' AND EXISTS(SELECT 1 FROM billing_events WHERE id=? AND user_id=?)").bind(next.state,next.periodEnd,next.cancelAtEnd?1:0,next.revision,next.updatedAt,input.userId,current.revision,id,input.userId),
 ]);
 return result[1].meta.changes?'applied':'conflict';
}
