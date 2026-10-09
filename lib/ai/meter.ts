import type { AIPolicy } from './policy';
import { limits } from './policy';
type DB = {
    prepare: (sql: string) => {
        bind: (...v: unknown[]) => ReturnType<DB['prepare']>;
        run: () => Promise<{
            meta: {
                changes?: number;
            };
        }>;
        first: <T>() => Promise<T | null>;
    };
};
export type Reservation = {
    userId: string;
    requestId: string;
    fingerprint: string;
    plan: string;
    provider: string;
    model: string;
    environment: 'test' | 'live';
    maxCostMicros: number;
    now: string;
};
// INSERT ... SELECT is one atomic SQLite statement. Outstanding/uncertain cost remains reserved.
export async function reserveUsage(db: DB, r: Reservation, p: AIPolicy) {
    if (p.killed || r.maxCostMicros < 1 || !Number.isSafeInteger(r.maxCostMicros))
        return 'disabled';
    const previous = await db.prepare('SELECT fingerprint,status FROM ai_usage WHERE user_id=? AND request_id=?').bind(r.userId, r.requestId).first<{
        fingerprint: string;
        status: string;
    }>();
    if (previous)
        return previous.fingerprint === r.fingerprint ? 'duplicate' : 'conflict';
    const l = limits(p, r.plan), day = r.now.slice(0, 10), month = r.now.slice(0, 7), minute = new Date(Date.parse(r.now) - 60000).toISOString();
    const result = await db.prepare(`INSERT INTO ai_usage(user_id,request_id,fingerprint,plan,provider,model,environment,status,reserved_micros,created_at)
 SELECT ?,?,?,?,?,?,?,'reserved',?,? WHERE
 (SELECT COUNT(*) FROM ai_usage WHERE user_id=? AND environment=? AND created_at>=?)<6 AND
 (SELECT COUNT(*) FROM ai_usage WHERE user_id=? AND environment=? AND substr(created_at,1,10)=?)<? AND
 (SELECT COUNT(*) FROM ai_usage WHERE user_id=? AND environment=? AND substr(created_at,1,7)=?)<? AND
 (SELECT COUNT(*) FROM ai_usage WHERE environment=? AND status='reserved')<? AND
 (SELECT COALESCE(SUM(COALESCE(cost_micros,reserved_micros)),0) FROM ai_usage WHERE environment=? AND substr(created_at,1,10)=?)+?<=? AND
 (SELECT COALESCE(SUM(COALESCE(cost_micros,reserved_micros)),0) FROM ai_usage WHERE environment=? AND substr(created_at,1,7)=?)+?<=?
 ON CONFLICT(user_id,request_id) DO NOTHING`).bind(r.userId, r.requestId, r.fingerprint, r.plan, r.provider, r.model, r.environment, r.maxCostMicros, r.now, r.userId, r.environment, minute, r.userId, r.environment, day, l.daily, r.userId, r.environment, month, l.monthly, r.environment, p.concurrency, r.environment, day, r.maxCostMicros, p.dailyBudgetMicros, r.environment, month, r.maxCostMicros, p.monthlyBudgetMicros).run();
    return result.meta.changes ? 'reserved' : 'limited';
}
export async function settleUsage(db: DB, userId: string, id: string, outcome: 'success' | 'failed' | 'timeout', usage?: {
    input: number;
    output: number;
    costMicros: number;
}) {
    if (usage && ![usage.input, usage.output, usage.costMicros].every(n => Number.isSafeInteger(n) && n >= 0))
        throw Error('Invalid provider usage');
    // Failures/timeouts without usage retain their conservative budget reservation.
    return db.prepare("UPDATE ai_usage SET status=?,input_tokens=?,output_tokens=?,cost_micros=?,usage_source=?,updated_at=? WHERE user_id=? AND request_id=? AND status='reserved'").bind(outcome, usage?.input ?? null, usage?.output ?? null, usage?.costMicros ?? null, usage ? 'provider' : 'unknown', new Date().toISOString(), userId, id).run();
}
