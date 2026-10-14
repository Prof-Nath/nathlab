"use client";
import { useState } from 'react';
import { brand } from '@/lib/site-config';
import { tutorModes, type TutorContext, type TutorMode } from '@/lib/ai/contract';
import { actions, type TutorAction } from '@/lib/ai/policy';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
type Turn = {
    request_id: string;
    question: string;
    response: string;
    created_at: string;
};
type Reply = {
    text: string;
    notice: string;
    source: string;
    liveActive: boolean;
};
type State = {
    signedIn: boolean;
    context: {
        title: string;
    } | null;
    turns: Turn[];
};
const labels: Record<TutorAction, string> = { explain: 'Explain', hint: 'Give a hint', walkthrough: 'Walk me through it', debug: 'Debug my code', quiz: 'Practice reflection', example: 'Give an example', review: 'Review my approach', different: 'Explain differently' };
export function NathTutor({ context, scope = 'lesson', readOnly = false }: {
    context: TutorContext;
    scope?: 'lesson' | 'practice' | 'assessment' | 'project';
    readOnly?: boolean;
}) { return <TutorSession key={(context.lessonId ?? context.skill) + scope + readOnly} context={context} scope={scope} readOnly={readOnly}/>; }
function TutorSession({ context, scope, readOnly }: {
    context: TutorContext;
    scope: string;
    readOnly: boolean;
}) {
    const [mode, setMode] = useState<TutorMode>('Coach'), [action, setAction] = useState<TutorAction>('hint'), [question, setQuestion] = useState(''), [code, setCode] = useState(context.draft ?? ''), [feedback, setFeedback] = useState(''), [shareCode, setShareCode] = useState(false), [shareFeedback, setShareFeedback] = useState(false), [includeOwnerFeedback, setOwnerFeedback] = useState(false), [includeProgress, setProgress] = useState(false), [hintLevel, setLevel] = useState(1), [data, setData] = useState<State | null>(null), [historyError, setHistoryError] = useState(false), [historyLoading, setHistoryLoading] = useState(false), [reply, setReply] = useState<Reply | null>(null), [message, setMessage] = useState(''), [busy, setBusy] = useState(false);
    async function load() { if (readOnly || !context.lessonId)
        return; setHistoryLoading(true); setHistoryError(false); try {
        const r = await fetch('/api/v1/tutor?context=' + encodeURIComponent(context.lessonId), { cache: 'no-store', signal: AbortSignal.timeout(20000) });
        const d = await r.json() as State & {
            error?: string;
        };
        if (!r.ok)
            throw Error(d.error);
        setData(d);
        setMessage('');
    }
    catch (e) {
        setHistoryError(true);
        setMessage(e instanceof Error ? e.message : 'Guidance unavailable. Your question remains here.');
    } finally { setHistoryLoading(false); } }
    async function send() { if (readOnly) return; setBusy(true); setMessage(''); try {
        const r = await fetch('/api/v1/tutor', { method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId: crypto.randomUUID(), contextId: context.lessonId, scope, question, action, mode, hintLevel, shareCode, code: shareCode ? code : undefined, shareFeedback, feedback: shareFeedback ? feedback : undefined, includeOwnerFeedback, includeProgress }) });
        const d = await r.json() as Reply & {
            error?: string;
        };
        if (!r.ok)
            throw Error(d.error);
        setReply(d);
        await load();
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to load guidance. Your question and code remain here.');
    }
    finally {
        setBusy(false);
    } }
    async function clear() { if (readOnly) return; if (!window.confirm('Delete your saved conversation for this activity? This cannot be undone. Learning progress and project evidence remain.'))
        return; setBusy(true); try {
        const r = await fetch('/api/v1/tutor?context=' + encodeURIComponent(context.lessonId ?? ''), { method: 'DELETE', signal: AbortSignal.timeout(20000) });
        if (!r.ok)
            throw Error('Unable to delete conversation.');
        setReply(null);
        await load();
        setMessage('Saved conversation deleted.');
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Unable to delete.');
    }
    finally {
        setBusy(false);
    } }
    const resources = mode === 'Teacher' ? [context.concept ?? 'Read the explanation and predict the example.', context.objective ?? ''] : mode === 'Coach' ? (context.hints?.slice(0, hintLevel) ?? ['Describe what you expected and the smallest check you can make.']) : mode === 'Challenge' ? [context.challenge ?? 'Try an independent example.'] : mode === 'Assessment' ? ['Use conceptual hints and explain your reasoning. Answer keys remain private.'] : (context.rubric ?? ['Compare your evidence with the rubric.']);
    return <Dialog onOpenChange={open => { if (open) {
        if (!shareCode)
            setCode(context.draft ?? code);
        void load();
    } }}><DialogTrigger asChild><Button variant="outline">Ask {brand.assistant}</Button></DialogTrigger><DialogContent className="max-h-[88dvh] max-w-2xl overflow-y-auto bg-card"><DialogHeader><DialogTitle>{brand.assistant}</DialogTitle><DialogDescription>{data?.context?.title ?? context.title}. Live AI tutoring is inactive.</DialogDescription></DialogHeader>
 <p className="rounded-lg border p-3 text-sm">Curriculum guidance and deterministic checks only. {readOnly ? 'Owner preview: guidance stays on this page; no questions, usage or conversations are saved.' : 'Questions are saved privately when signed in; these resources are not generated answers.'} No external provider receives your question or code.</p>
 <label id="tutor-mode-label">Tutor mode</label><Select value={mode} onValueChange={v => setMode(v as TutorMode)}><SelectTrigger aria-labelledby="tutor-mode-label"><SelectValue /></SelectTrigger><SelectContent>{tutorModes.map(m => <SelectItem value={m} key={m}>{m} Mode</SelectItem>)}</SelectContent></Select>
 <div className="space-y-2 text-base leading-7">{resources.filter(Boolean).map((r, i) => <p key={i} className="whitespace-pre-wrap">{r}</p>)}</div>
 {readOnly && <div className="flex items-center gap-3"><span>Hint level {hintLevel}</span><Button variant="outline" disabled={hintLevel >= Math.max(1, context.hints?.length ?? 1)} onClick={() => setLevel(n => n + 1)}>Next hint</Button></div>}
 {context.lessonId && !readOnly && <>{historyLoading && <p role="status">Loading your private guidance history…</p>}{historyError && <div role="alert"><p>Guidance history could not load. Your question and attempt remain in this dialog.</p><Button variant="outline" disabled={busy || historyLoading} onClick={() => void load()}>Retry loading guidance</Button></div>}<label id="tutor-action-label">How would you like to study?</label><Select value={action} onValueChange={v => setAction(v as TutorAction)}><SelectTrigger aria-labelledby="tutor-action-label"><SelectValue /></SelectTrigger><SelectContent>{actions.map(a => <SelectItem value={a} key={a}>{labels[a]}</SelectItem>)}</SelectContent></Select>
 <label className="block">Your question<textarea maxLength={2000} className="mt-2 min-h-24 w-full rounded-lg border bg-background p-3" value={question} onChange={e => setQuestion(e.target.value)} placeholder="What are you trying to understand?"/></label>
 <label className="flex items-center gap-2"><Checkbox checked={shareCode} onCheckedChange={v => setShareCode(v === true)}/>Share an attempt excerpt with this guidance request</label>{shareCode && <label className="block">Code or design attempt (remove passwords and personal data)<textarea maxLength={6000} className="mt-2 min-h-32 w-full rounded-lg border bg-background p-3 font-mono" value={code} onChange={e => setCode(e.target.value)}/></label>}
 <label className="flex items-center gap-2"><Checkbox checked={shareFeedback} onCheckedChange={v => setShareFeedback(v === true)}/>Share execution feedback</label>{shareFeedback && <label>Paste observed feedback. It will be labeled learner-shared, not verified execution.<textarea maxLength={2000} className="mt-2 w-full rounded-lg border bg-background p-3" value={feedback} onChange={e => setFeedback(e.target.value)}/></label>}
 {scope === 'project' && <label className="flex items-center gap-2"><Checkbox checked={includeOwnerFeedback} onCheckedChange={v => setOwnerFeedback(v === true)}/>Include my latest owner feedback for this project</label>}
 <label className="flex items-center gap-2"><Checkbox checked={includeProgress} onCheckedChange={v => setProgress(v === true)}/>Include my primary skill and completed-lesson count</label>
 <p className="text-sm text-muted-foreground">Up to 20 saved turns per activity and 100 total. Turns older than 30 days are hidden and cleaned on your next request. Shared code is checked but is not saved as a separate code transcript.</p>
 {action === 'hint' && <div className="flex items-center gap-3"><span>Hint level {hintLevel} of 4</span><Button variant="outline" disabled={hintLevel === 4} onClick={() => setLevel(n => Math.min(4, n + 1))}>Next hint level</Button></div>}
 <Button disabled={busy || historyLoading || historyError || !question.trim() || !data?.signedIn} onClick={() => void send()}>{busy ? 'Loading resources…' : 'Load guidance and save question'}</Button>{data && !data.signedIn && <p>Sign in through your profile to save questions.</p>}
 {reply && <section className="rounded-lg border p-4" aria-live="polite"><h3 className="font-semibold">Guided resources</h3><p className="mt-2 whitespace-pre-wrap leading-7">{reply.text}</p><p className="mt-3 text-sm text-muted-foreground">{reply.notice}</p></section>}
 {!!data?.turns.length && <details><summary className="cursor-pointer">My recent questions ({data.turns.length})</summary>{data.turns.map(t => <article className="mt-3 rounded border p-3" key={t.request_id}><p className="font-semibold whitespace-pre-wrap">{t.question}</p><p className="mt-2 whitespace-pre-wrap text-sm">{(JSON.parse(t.response) as Reply).text}</p></article>)}<Button variant="outline" className="mt-3" disabled={busy} onClick={() => void clear()}>Delete this conversation</Button></details>}
 </>}
 <p role="status" className="text-sm">{message}</p>
 </DialogContent></Dialog>;
}
