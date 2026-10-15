import {trialTerms} from '@/lib/billing/policy';
import {database,identity,json,unavailable} from '@/lib/server';
import {policyState,subscriptionStatus,usageAllowance,classification,access} from '@/lib/billing/server';
import {pathModules} from '@/lib/paths/catalog';
import {modules} from '@/lib/learning/curriculum';
import {arena} from '@/lib/learning/arena';
import {labs} from '@/lib/labs/catalog';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const {policy,revision}=await policyState(),user=await identity();
 const id=new URL(request.url).searchParams.get('content');
 if(id)return json({access:user?await access(user.userId,id):{...classification(id,policy),allowed:null,reason:policy.mode==='open_beta'?'open_beta':'sign_in'},mode:policy.mode});
 const history=user?await database().prepare('SELECT kind,environment,amount,currency,created_at FROM billing_events WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 30').bind(user.userId).all():null;
 return json({signedIn:!!user,subscription:user?await subscriptionStatus(user.userId):null,policy:{...policy,prices:{NGN:{monthly:null,annual:null},USD:{monthly:null,annual:null}}},revision,billingEnabled:false,provider:'disabled',trialEnabled:false,trial:trialTerms(policy),discountsEnabled:false,usage:usageAllowance(policy),history:history?.results??[],catalog:[...modules,...pathModules,...arena,...labs].map(m=>({id:m.id,...classification(m.id,policy)}))});
}catch(e){return unavailable(e)}}
