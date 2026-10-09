import { database, identity, owner, json, sameOrigin, unavailable } from '@/lib/server';
import { aiSettings } from '@/lib/ai/server';
import { validAIPolicy, liveTutoringEnabled } from '@/lib/ai/policy';
export async function GET() { try {
    if (!owner(await identity()))
        return json({ error: 'Owner access required.' }, 403);
    const db = database();
    return json({ ...await aiSettings(), liveActive: liveTutoringEnabled, provider: 'none', metrics: (await db.prepare('SELECT environment,provider,model,plan,status,COUNT(*) AS requests,COUNT(DISTINCT user_id) AS users,SUM(input_tokens) AS inputTokens,SUM(output_tokens) AS outputTokens,SUM(cost_micros) AS estimatedCostMicros,SUM(CASE WHEN cost_micros IS NULL THEN reserved_micros ELSE 0 END) AS uncertainReservedMicros FROM ai_usage WHERE environment!="guidance" GROUP BY environment,provider,model,plan,status').all()).results, guidance: (await db.prepare('SELECT COUNT(*) AS requests,COUNT(DISTINCT user_id) AS users FROM ai_turns').first()), audit: (await db.prepare("SELECT action,detail,created_at FROM billing_audit WHERE action='tutor_policy' ORDER BY created_at DESC LIMIT 30").all()).results });
}
catch (e) {
    return unavailable(e);
} }
export async function POST(request: Request) {
    try {
        const user = await identity();
        if (!owner(user))
            return json({ error: 'Owner access required.' }, 403);
        if (!sameOrigin(request))
            return json({ error: 'Invalid origin.' }, 403);
        const raw = await request.text();
        if (raw.length > 5000)
            return json({ error: 'Request too large.' }, 413);
        const b = JSON.parse(raw);
        if (!b || typeof b !== 'object' || Array.isArray(b))
            return json({ error: 'Invalid request body.' }, 400);
        if (!validAIPolicy(b.policy) || !Number.isSafeInteger(b.revision))
            return json({ error: 'Invalid tutor limits.' }, 400);
        const p = b.policy;
        const clean = { killed: p.killed, maxContextChars: p.maxContextChars, maxOutputTokens: p.maxOutputTokens, timeoutMs: p.timeoutMs, concurrency: p.concurrency, dailyBudgetMicros: p.dailyBudgetMicros, monthlyBudgetMicros: p.monthlyBudgetMicros, freeDaily: p.freeDaily, freeMonthly: p.freeMonthly, proDaily: p.proDaily, proMonthly: p.proMonthly };
        const db = database(), now = new Date().toISOString(), auditId = crypto.randomUUID();
        const results = await db.batch([db.prepare("INSERT INTO ai_settings(id,policy,revision,updated_at) SELECT 'tutor',?,1,? WHERE (?=0 OR EXISTS(SELECT 1 FROM ai_settings WHERE id='tutor')) ON CONFLICT(id) DO UPDATE SET policy=excluded.policy,revision=ai_settings.revision+1,updated_at=excluded.updated_at WHERE ai_settings.revision=?").bind(JSON.stringify(clean), now, b.revision, b.revision), db.prepare("INSERT INTO billing_audit(id,actor_id,action,target,detail,created_at) SELECT ?,?,'tutor_policy','tutor',?,? WHERE changes()=1").bind(auditId, user!.userId, JSON.stringify({ policy: clean, liveActive: false }), now)]);
        if (!results[0].meta.changes)
            return json({ error: 'Configuration changed. Reload before saving.' }, 409);
        return json({ ...await aiSettings(), liveActive: false });
    }
    catch (e) {
        if (e instanceof SyntaxError)
            return json({ error: 'Invalid request body.' }, 400);
        return unavailable(e);
    }
}
