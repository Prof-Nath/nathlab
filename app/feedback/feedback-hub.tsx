"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PageFrame, useAccount } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { clientAPI } from "@/lib/client-api";
import type { Ticket, FeedbackMessage } from "@/lib/feedback";
export function FeedbackHub({ admin = false }: { admin?: boolean }) {
  const { account } = useAccount();
  return <FeedbackSession key={`${admin}-${account?.email || "anonymous"}`} admin={admin}/>;
}
function FeedbackSession({ admin }: { admin: boolean }) {
  const params = useSearchParams();
  const { account, loading: accountLoading } = useAccount();
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [selected, setSelected] = useState(params.get("id") || ""),
    [thread, setThread] = useState<{
      ticket: Ticket;
      messages: FeedbackMessage[];
    } | null>(null);
  const [kind, setKind] = useState(["sponsorship", "partnership"].includes(params.get("kind") || "") ? params.get("kind")! : "problem"),
    [subject, setSubject] = useState(""),
    [body, setBody] = useState(""),
    [context] = useState(params.get("from") || ""),
    [reply, setReply] = useState(""),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [loadedList, setLoadedList] = useState("");
  const requestId = useRef(""),
    replyId = useRef("");
  const base = "/api/v1/feedback?" + (admin ? "owner=1&" : "");
  const loading = !!account?.signedIn && loadedList !== base + page;
  const loadList = useCallback(async () => {
    try {
      const v = await clientAPI<{ tickets: Ticket[]; hasMore: boolean }>(base + "page=" + page);
      setTickets(v.tickets);
      setMore(v.hasMore);
    } finally { setLoadedList(base + page); }
  }, [base, page]);
  useEffect(() => {
    if (!account?.signedIn || (admin && !account.isOwner)) return;
    let active = true;
    loadList()
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [account?.signedIn, account?.isOwner, admin, loadList]);
  useEffect(() => {
    replyId.current = "";
    if (!selected || !account?.signedIn) return;
    let active = true;
    clientAPI<{ ticket: Ticket; messages: FeedbackMessage[] }>(
      base + "id=" + encodeURIComponent(selected),
    )
      .then((v) => {
        if (active) setThread(v);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [selected, base, account?.signedIn]);
  async function act(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await task();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save. Your message is still here; retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function create() {
    await act(async () => {
      requestId.current ||= crypto.randomUUID();
      const v = await clientAPI<{ id: string }>("/api/v1/feedback", {
        action: "create",
        id: requestId.current,
        kind,
        subject,
        body,
        context,
      });
      requestId.current = "";
      setSubject("");
      setBody("");
      setReply("");
      setSelected(v.id);
      setMessage(
        "Sent privately to the owner. Replies will appear here and in Updates.",
      );
      await loadList();
    });
  }
  async function sendReply() {
    await act(async () => {
      replyId.current ||= crypto.randomUUID();
      await clientAPI("/api/v1/feedback", {
        action: "reply",
        id: selected,
        messageId: replyId.current,
        body: reply,
      });
      replyId.current = "";
      setReply("");
      setMessage(
        admin
          ? "Reply sent to the learner’s inbox."
          : "Follow-up sent to the owner.",
      );
      setThread(await clientAPI(base + "id=" + encodeURIComponent(selected)));
      await loadList();
    });
  }
  async function status(value: string) {
    await act(async () => {
      await clientAPI("/api/v1/feedback", {
        action: "status",
        id: selected,
        status: value,
      });
      setThread(await clientAPI(base + "id=" + encodeURIComponent(selected)));
      await loadList();
    });
  }
  function select(id: string) {
    setReply("");
    setThread(null);
    setSelected(id);
    setError("");
    setMessage("");
    history.replaceState(
      null,
      "",
      (admin ? "/admin/feedback" : "/feedback") +
        "?id=" +
        encodeURIComponent(id),
    );
  }
  return (
    <PageFrame>
      <p className="eyebrow">{admin ? "OWNER INBOX" : "WE’RE LISTENING"}</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        {admin ? "Learner feedback" : "Feedback & help"}
      </h1>
      <p className="my-4 max-w-3xl leading-7 text-muted-foreground">
        {admin
          ? "Read private reports, reply to learners and track what needs attention. Replies appear in the learner’s on-site inbox; email opens your own mail app."
          : "Send feedback, report a problem or enquire about working together. Your message and signed-in email are shared with the owner, never posted publicly. Please leave out passwords and sensitive information."}
      </p>
      {accountLoading ? (
        <p role="status">Loading your account…</p>
      ) : !account?.signedIn ? (
        <a
          className="text-primary underline"
          href={
            "/signin-with-chatgpt?return_to=" +
            encodeURIComponent(
              context && (kind === "sponsorship" || kind === "partnership")
                ? "/feedback?kind=" + kind + "&from=" + encodeURIComponent(context)
                : "/feedback",
            )
          }
        >
          Sign in to send and track feedback
        </a>
      ) : admin && !account.isOwner ? (
        <p role="alert">Owner access required.</p>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-3">
            <Button
              variant="outline"
              disabled={busy || loading}
              onClick={() =>
                void act(async () => {
                  await loadList();
                  if (selected)
                    setThread(
                      await clientAPI(
                        base + "id=" + encodeURIComponent(selected),
                      ),
                    );
                })
              }
            >
              Refresh inbox
            </Button>
            {!admin && (
              <Button onClick={() => select("")} disabled={busy}>
                New feedback
              </Button>
            )}
            {admin && (
              <a className="self-center text-primary underline" href="/admin">
                Back to owner dashboard
              </a>
            )}
          </div>
          {error && (
            <p role="alert" className="panel mb-5 text-orange-200">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="panel mb-5 text-emerald-200">
              {message}
            </p>
          )}
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)]">
            <section className="panel">
              <h2 className="text-xl font-semibold">
                {admin ? "Reports" : "Your conversations"}
              </h2>
              {loading && (
                <p role="status" className="my-4">
                  Loading reports…
                </p>
              )}
              {!loading && !tickets.length && (
                <p className="my-4 text-muted-foreground">No reports yet.</p>
              )}
              <div className="my-4 space-y-3">
                {tickets.map((t) => (
                  <button
                    key={t.id}
                    disabled={busy}
                    onClick={() => select(t.id)}
                    aria-pressed={selected === t.id}
                    className={
                      "w-full rounded-xl border p-4 text-left " +
                      (selected === t.id
                        ? "border-primary bg-primary/5"
                        : "border-border")
                    }
                  >
                    <span className="text-sm text-muted-foreground">
                      {({ problem: "Problem", suggestion: "Suggestion", sponsorship: "Sponsorship enquiry", partnership: "Partnership enquiry" } as Record<string, string>)[t.kind] || "Feedback"} ·{" "}
                      {t.status}
                    </span>
                    <b className="mt-1 block break-words">{t.subject}</b>
                    {admin && (
                      <span className="mt-2 block text-sm text-muted-foreground">
                        {t.name}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  disabled={page === 0 || loading || busy}
                  onClick={() => setPage(page - 1)}
                >
                  Newer
                </Button>
                <span className="text-sm">Page {page + 1}</span>
                <Button
                  variant="ghost"
                  disabled={!more || loading || busy}
                  onClick={() => setPage(page + 1)}
                >
                  Older
                </Button>
              </div>
            </section>
            {selected ? (
              <section className="panel">
                {!thread || thread.ticket.id !== selected ? (
                  <p role="status">Loading conversation…</p>
                ) : (
                  <>
                    <p className="eyebrow">{thread.ticket.status}</p>
                    <h2 className="mt-3 break-words text-2xl font-semibold">
                      {thread.ticket.subject}
                    </h2>
                    {thread.ticket.context && (
                      <a
                        className="mt-3 block break-all text-primary underline"
                        href={thread.ticket.context}
                      >
                        Related page: {thread.ticket.context}
                      </a>
                    )}
                    {admin && (
                      <div className="my-4 space-y-3">
                        <p>
                          {thread.ticket.name} · {thread.ticket.email}
                        </p>
                        <a
                          className="text-primary underline"
                          href={
                            "mailto:" +
                            encodeURIComponent(thread.ticket.email || "") +
                            "?subject=" +
                            encodeURIComponent("Re: " + thread.ticket.subject)
                          }
                        >
                          Email learner (opens mail app)
                        </a>
                        <label className="block" id="status-label">
                          Report status
                        </label>
                        <Select
                          value={thread.ticket.status}
                          onValueChange={status}
                          disabled={busy}
                        >
                          <SelectTrigger aria-labelledby="status-label">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["open", "reviewing", "resolved"].map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <ol className="my-5 space-y-4">
                      {thread.messages.map((m) => (
                        <li
                          key={m.id}
                          className={
                            "rounded-xl border p-4 " +
                            (m.author_role === "owner"
                              ? "border-primary/30 bg-primary/5"
                              : "border-border")
                          }
                        >
                          <p className="text-sm text-muted-foreground">
                            {m.author_role === "owner" ? "Owner" : "Learner"} ·{" "}
                            {new Date(m.created_at).toLocaleString()}
                          </p>
                          <p className="feedback-copy mt-2">{m.body}</p>
                        </li>
                      ))}
                    </ol>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void sendReply();
                      }}
                    >
                      <label htmlFor="reply" className="font-medium">
                        {admin
                          ? "Your reply to this learner"
                          : "Add a follow-up"}
                      </label>
                      <textarea
                        id="reply"
                        className="form-field"
                        rows={4}
                        maxLength={4000}
                        required
                        value={reply}
                        disabled={busy}
                        onChange={(e) => setReply(e.target.value)}
                      />
                      <Button className="mt-4" disabled={busy || !reply.trim()}>
                        {busy ? "Sending…" : "Send reply"}
                      </Button>
                    </form>
                  </>
                )}
              </section>
            ) : !admin ? (
              <form
                className="panel space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void create();
                }}
              >
                <h2 className="text-xl font-semibold">
                  What would you like to share?
                </h2>
                <div>
                  <label id="kind-label" className="mb-2 block">
                    Type
                  </label>
                  <Select value={kind} onValueChange={setKind} disabled={busy}>
                    <SelectTrigger aria-labelledby="kind-label">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="problem">Report a problem</SelectItem>
                      <SelectItem value="suggestion">
                        Suggestion or feedback
                      </SelectItem>
                      <SelectItem value="sponsorship">Sponsorship enquiry</SelectItem>
                      <SelectItem value="partnership">Partnership enquiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className="block" htmlFor="subject">
                  Subject
                  <input
                    id="subject"
                    className="form-field"
                    required
                    maxLength={140}
                    value={subject}
                    disabled={busy}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </label>
                <label className="block" htmlFor="feedback-body">
                  {kind === "problem"
                    ? "What happened? What did you expect, and how can we repeat it?"
                    : kind === "sponsorship" || kind === "partnership" ? "Tell us about your organization, idea and how we could work together" : "Your feedback"}
                  <textarea
                    id="feedback-body"
                    className="form-field"
                    rows={7}
                    maxLength={4000}
                    required
                    value={body}
                    disabled={busy}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </label>
                {context && (
                  <p className="break-all text-sm text-muted-foreground">
                    Related page: {context}
                  </p>
                )}
                <Button disabled={busy || !body.trim() || !subject.trim()}>
                  {busy ? "Sending…" : "Send privately to owner"}
                </Button>
              </form>
            ) : (
              <section className="panel">
                <h2 className="text-xl font-semibold">
                  Choose a report to read and reply.
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Learners receive a private update when you send an on-site
                  reply.
                </p>
              </section>
            )}
          </div>
        </>
      )}
    </PageFrame>
  );
}
