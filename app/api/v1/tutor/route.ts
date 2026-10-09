import { database, identity, json, sameOrigin, unavailable } from '@/lib/server';
import { curriculumContext } from '@/lib/ai/context';
import { guidance } from '@/lib/ai/guidance';
import { actions, sensitiveText, liveTutoringEnabled, type TutorAction } from '@/lib/ai/policy';
import { aiSettings, digest, recentTurns,preparedAllowances } from '@/lib/ai/server';
import { subscriptionStatus } from '@/lib/billing/server';
export async function GET(request: Request) {
    try {
        const id = new URL(request.url).searchParams.get('context') ?? '', context = curriculumContext(id), user = await identity(), settings = await aiSettings();
        return json({ liveActive: liveTutoringEnabled, source: 'guided_resources', signedIn: !!user, context, turns: user && context ? await recentTurns(user.userId, id) : [], limits: { liveDaily: 0, liveMonthly: 0, maxContextChars: settings.policy.maxContextChars,prepared:user?await preparedAllowances(user.userId):null }, retentionDays: 30 });
    }
    catch (e) {
        return unavailable(e);
    }
}
export async function POST(request: Request) {
    try {
        const user = await identity();
        if (!user)
            return json({ error: 'Sign in to ask and save a private conversation.' }, 401);
        if (!sameOrigin(request))
            return json({ error: 'Invalid request origin.' }, 403);
        const raw = await request.text();
        if (raw.length > 16000)
            return json({ error: 'Share a smaller question or code excerpt.' }, 413);
        const b = JSON.parse(raw);
        if (!b || typeof b !== 'object' || Array.isArray(b))
            return json({ error: 'Invalid request body.' }, 400);
        if (typeof b.contextId !== 'string' || typeof b.question !== 'string' || !b.question.trim() || b.question.length > 2000 || !actions.includes(b.action) || !['Teacher', 'Coach', 'Challenge', 'Assessment', 'Review'].includes(b.mode) || typeof b.requestId !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(b.requestId) || !Number.isInteger(b.hintLevel) || b.hintLevel < 1 || b.hintLevel > 4)
            return json({ error: 'Invalid tutoring request.' }, 400);
        if (b.code !== undefined && (typeof b.code !== 'string' || b.code.length > 6000 || b.shareCode !== true))
            return json({ error: 'Code sharing requires your explicit choice and a small excerpt.' }, 400);
        if (b.feedback !== undefined && (typeof b.feedback !== 'string' || b.feedback.length > 2000 || b.shareFeedback !== true))
            return json({ error: 'Feedback sharing requires your explicit choice.' }, 400);
        const context = curriculumContext(b.contextId, b.scope === 'project');
        if (!context)
            return json({ error: 'This learning context is not available.' }, 404);
        if (b.mode === 'Assessment' || b.scope === 'assessment' || b.scope === 'practice')
            context.restricted = true;
        if ([b.question, b.code ?? '', b.feedback ?? ''].some(s => sensitiveText(s)))
            return json({ error: 'Remove passwords, API keys and other secrets before sharing.' }, 400);
        const { policy } = await aiSettings(), code = b.shareCode ? b.code ?? '' : '', feedback = b.shareFeedback ? b.feedback ?? '' : '';
        let authorizedFeedback = '', progress: null | {
            primarySkill: unknown;
            completed: number;
        } = null;
        const db = database();
        if (b.includeOwnerFeedback === true) {
            const f = await db.prepare("SELECT feedback FROM project_submissions WHERE user_id=? AND module_id=? AND reviewed_at IS NOT NULL ORDER BY reviewed_at DESC LIMIT 1").bind(user.userId, context.id).first<{
                feedback: string;
            }>();
            authorizedFeedback = f?.feedback.slice(0, 2000) ?? '';
            if (sensitiveText(authorizedFeedback))
                authorizedFeedback = 'Feedback omitted because it may contain sensitive text.';
        }
        if (b.includeProgress === true) {
            const p = await db.prepare('SELECT primary_skill FROM learning_state WHERE user_id=?').bind(user.userId).first();
            const n = await db.prepare('SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL').bind(user.userId).first<{
                n: number;
            }>();
            progress = { primarySkill: p?.primary_skill ?? null, completed: Number(n?.n ?? 0) };
        }
        if (JSON.stringify({ context, question: b.question, code, feedback, authorizedFeedback, progress }).length > policy.maxContextChars)
            return json({ error: 'This request exceeds the context limit. Share a smaller excerpt.' }, 413);
        const fingerprint = await digest(JSON.stringify({ contextId: context.id, scope: b.scope, question: b.question, action: b.action, mode: b.mode, code, feedback, hintLevel: b.hintLevel, ownerFeedback: !!b.includeOwnerFeedback, progress: !!b.includeProgress }));
        const prior = await db.prepare('SELECT fingerprint,response FROM ai_turns WHERE user_id=? AND request_id=?').bind(user.userId, b.requestId).first<{
            fingerprint: string;
            response: string;
        }>();
        if (prior)
            return prior.fingerprint === fingerprint ? json({ ...JSON.parse(prior.response), replayed: true }) : json({ error: 'Request identifier already used for different content.' }, 409);
        const ledger = await db.prepare('SELECT request_id FROM ai_usage WHERE user_id=? AND request_id=?').bind(user.userId, b.requestId).first();
        if (ledger)
            return json({ error: 'This request was already processed and its conversation was deleted. Use a new request identifier.' }, 409);
        const subscription = await subscriptionStatus(user.userId);
        const text = guidance(context, b.action as TutorAction, b.hintLevel, code, feedback) + (authorizedFeedback ? '\nYour latest owner feedback (not a new review):\n' + authorizedFeedback : '');
        const response = { text, source: 'guided_resources', liveActive: false, questionAnsweredByAI: false, context: { id: context.id, title: context.title, skill: context.skill, stage: context.stage, objectives: context.objectives, restricted: context.restricted }, shared: { code: !!code, feedback: !!feedback, ownerFeedback: !!authorizedFeedback, progress }, plan: subscription.plan, notice: 'These are curriculum resources and deterministic checks, not a live AI answer to your question. No code was executed and no external provider was contacted.' };
        const now = new Date().toISOString(), minute = new Date(Date.now() - 60000).toISOString(), day = now.slice(0, 10);
        const batch = await db.batch([db.prepare(`INSERT INTO ai_usage(user_id,request_id,fingerprint,plan,provider,model,environment,status,reserved_micros,cost_micros,usage_source,created_at) SELECT ?,?,?,?,'none','none','guidance','success',0,0,'not_applicable',? WHERE (SELECT COUNT(*) FROM ai_usage WHERE user_id=? AND environment='guidance' AND created_at>?)<6 AND (SELECT COUNT(*) FROM ai_usage WHERE user_id=? AND environment='guidance' AND substr(created_at,1,10)=?)<80 ON CONFLICT(user_id,request_id) DO NOTHING`).bind(user.userId, b.requestId, fingerprint, subscription.plan, now, user.userId, minute, user.userId, day), db.prepare(`INSERT INTO ai_turns(user_id,request_id,context_id,fingerprint,question,response,created_at) SELECT ?,?,?,?,?,?,? WHERE changes()=1`).bind(user.userId, b.requestId, context.id, fingerprint, b.question.trim(), JSON.stringify(response), now)]);
        const result = batch[0];
        if (!result.meta.changes) {
            const duplicate = await db.prepare('SELECT fingerprint,response FROM ai_turns WHERE user_id=? AND request_id=?').bind(user.userId, b.requestId).first<{
                fingerprint: string;
                response: string;
            }>();
            if (duplicate)
                return duplicate.fingerprint === fingerprint ? json({ ...JSON.parse(duplicate.response), replayed: true }) : json({ error: 'Conflicting request.' }, 409);
            return json({ error: 'Guidance request limit reached. Your question remains in the editor; try later.' }, 429);
        }
        // Bounded private history: 20 recent turns per activity, max 100 total; opportunistic retention cleanup.
        await db.batch([db.prepare('DELETE FROM ai_turns WHERE user_id=? AND created_at<?').bind(user.userId, new Date(Date.now() - 30 * 86400000).toISOString()), db.prepare('DELETE FROM ai_turns WHERE user_id=? AND context_id=? AND request_id NOT IN (SELECT request_id FROM ai_turns WHERE user_id=? AND context_id=? ORDER BY created_at DESC,request_id DESC LIMIT 20)').bind(user.userId, context.id, user.userId, context.id), db.prepare('DELETE FROM ai_turns WHERE user_id=? AND request_id NOT IN (SELECT request_id FROM ai_turns WHERE user_id=? ORDER BY created_at DESC,request_id DESC LIMIT 100)').bind(user.userId, user.userId)]);
        return json(response);
    }
    catch (e) {
        if (e instanceof SyntaxError)
            return json({ error: 'Invalid request body.' }, 400);
        return unavailable(e);
    }
}
export async function DELETE(request: Request) { try {
    const user = await identity();
    if (!user)
        return json({ error: 'Sign in first.' }, 401);
    if (!sameOrigin(request))
        return json({ error: 'Invalid request origin.' }, 403);
    const id = new URL(request.url).searchParams.get('context');
    if (!id || !curriculumContext(id))
        return json({ error: 'Choose a valid conversation.' }, 400);
    await database().prepare('DELETE FROM ai_turns WHERE user_id=? AND context_id=?').bind(user.userId, id).run();
    return json({ deleted: true });
}
catch (e) {
    return unavailable(e);
} }
