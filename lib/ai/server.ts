import { database } from '@/lib/server';
import { defaultAIPolicy, type AIPolicy } from './policy';
import {policyState,subscriptionStatus} from '@/lib/billing/server';
export async function preparedAllowances(uid:string){
    const [settings,billing,status]=await Promise.all([aiSettings(),policyState(),subscriptionStatus(uid)]);
    return {plan:status.plan,daily:status.plan==='pro'?Math.min(settings.policy.proDaily,billing.policy.aiDaily):settings.policy.freeDaily,monthly:status.plan==='pro'?Math.min(settings.policy.proMonthly,billing.policy.aiMonthly):settings.policy.freeMonthly};
}
export async function aiSettings() { const row = await database().prepare("SELECT policy,revision FROM ai_settings WHERE id='tutor'").first<{
    policy: string;
    revision: number;
}>(); return { policy: row ? JSON.parse(row.policy) as AIPolicy : structuredClone(defaultAIPolicy), revision: row?.revision ?? 0 }; }
export async function digest(value: string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))).map(n => n.toString(16).padStart(2, '0')).join(''); }
export async function recentTurns(uid: string, id: string) { return (await database().prepare('SELECT request_id,question,response,created_at FROM ai_turns WHERE user_id=? AND context_id=? AND created_at>? ORDER BY created_at DESC LIMIT 20').bind(uid, id, new Date(Date.now() - 30 * 86400000).toISOString()).all()).results.reverse(); }
