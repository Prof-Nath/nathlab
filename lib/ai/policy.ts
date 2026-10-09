// Live activation requires a separate deployment change and explicit provider approval.
export const liveTutoringEnabled = false;
export const actions = ['explain', 'hint', 'walkthrough', 'debug', 'quiz', 'example', 'review', 'different'] as const;
export type TutorAction = typeof actions[number];
export type AIPolicy = {
    killed: boolean;
    maxContextChars: number;
    maxOutputTokens: number;
    timeoutMs: number;
    concurrency: number;
    dailyBudgetMicros: number;
    monthlyBudgetMicros: number;
    freeDaily: number;
    freeMonthly: number;
    proDaily: number;
    proMonthly: number;
};
export const defaultAIPolicy: AIPolicy = { killed: true, maxContextChars: 16000, maxOutputTokens: 800, timeoutMs: 20000, concurrency: 2, dailyBudgetMicros: 0, monthlyBudgetMicros: 0, freeDaily: 0, freeMonthly: 0, proDaily: 0, proMonthly: 0 };
export function validAIPolicy(p: unknown): p is AIPolicy {
    if (!p || typeof p !== 'object' || Array.isArray(p))
        return false;
    const v = p as Record<string, unknown>;
    return typeof v.killed === 'boolean' && Object.entries({ maxContextChars: [1000, 24000], maxOutputTokens: [100, 2000], timeoutMs: [1000, 30000], concurrency: [1, 5], dailyBudgetMicros: [0, 100000000], monthlyBudgetMicros: [0, 1000000000], freeDaily: [0, 100], freeMonthly: [0, 3000], proDaily: [0, 500], proMonthly: [0, 15000] }).every(([k, [lo, hi]]) => Number.isSafeInteger(v[k]) && Number(v[k]) >= lo && Number(v[k]) <= hi);
}
export function limits(p: AIPolicy, plan: string) { return plan === 'pro' ? { daily: p.proDaily, monthly: p.proMonthly } : { daily: p.freeDaily, monthly: p.freeMonthly }; }
export function sensitiveText(s: string) { return /(?:sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:api[_ -]?key|password|secret|authorization)\s*[:=]\s*["']?[^\s"']{8,})/i.test(s); }
