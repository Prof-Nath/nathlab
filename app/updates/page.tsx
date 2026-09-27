"use client";
import { useEffect, useRef, useState } from "react";
import { PageFrame, useAccount } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { clientAPI } from "@/lib/client-api";
import type { Notice } from "@/lib/feedback";
export default function Updates() {
  const { account } = useAccount(),
    [items, setItems] = useState<Notice[]>([]),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [title, setTitle] = useState(""),
    [body, setBody] = useState(""),
    [message, setMessage] = useState("");
  const id = useRef("");
  async function load() {
    const v = await clientAPI<{ items: Notice[]; hasMore: boolean }>(
      "/api/v1/notifications?page=" + page,
    );
    setItems(v.items);
    setMore(v.hasMore);
  }
  useEffect(() => {
    if (account?.signedIn) void load().catch((e) => setError(e.message));
  }, [page, account?.signedIn]);
  async function mark(n: Notice) {
    setBusy(true);
    try {
      await clientAPI("/api/v1/notifications", { action: "read", id: n.id });
      await load();
      window.dispatchEvent(new Event("notices-changed"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    setBusy(true);
    setError("");
    try {
      id.current ||= crypto.randomUUID();
      await clientAPI("/api/v1/notifications", {
        action: "publish",
        id: id.current,
        title,
        body,
      });
      id.current = "";
      setTitle("");
      setBody("");
      setMessage("Update published to all learner inboxes.");
      await load();
      window.dispatchEvent(new Event("notices-changed"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageFrame>
      <p className="eyebrow">STAY IN THE LOOP</p>
      <h1 className="mt-3 text-4xl font-bold">Updates & replies</h1>
      <p className="my-4 text-muted-foreground">
        What’s new on the platform and private replies to your feedback.
      </p>
      {error && (
        <p role="alert" className="panel mb-4 text-orange-200">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="panel mb-4">
          {message}
        </p>
      )}
      {!account?.signedIn ? (
        <p>Sign in to read your updates.</p>
      ) : (
        <>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void load().catch((e) => setError(e.message))}
          >
            Refresh
          </Button>
          <div className="my-6 space-y-4">
            {items.length ? (
              items.map((n) => (
                <article key={n.id} className="panel">
                  <p className="text-sm text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()} ·{" "}
                    {n.read_at ? "Read" : "Unread"}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold">{n.title}</h2>
                  <p className="feedback-copy my-4 text-muted-foreground">
                    {n.body}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {n.href !== "/updates" && (
                      <a
                        href={n.href}
                        className="self-center text-primary underline"
                      >
                        Open conversation
                      </a>
                    )}
                    {!n.read_at && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => void mark(n)}
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <p className="panel">No updates yet.</p>
            )}
          </div>
          <div className="flex gap-4">
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Newer
            </Button>
            <Button
              variant="outline"
              disabled={!more}
              onClick={() => setPage(page + 1)}
            >
              Older
            </Button>
          </div>
        </>
      )}
      {account?.isOwner && (
        <form
          className="panel mt-10 max-w-3xl"
          onSubmit={(e) => {
            e.preventDefault();
            void publish();
          }}
        >
          <p className="eyebrow">OWNER TOOLS</p>
          <h2 className="my-3 text-xl font-semibold">
            Publish a platform update
          </h2>
          <p className="mb-4 text-muted-foreground">
            This message will appear in every learner’s on-site inbox. It does
            not send email.
          </p>
          <label htmlFor="update-title">
            Title
            <input
              id="update-title"
              className="form-field mb-4"
              maxLength={140}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={busy}
            />
          </label>
          <label htmlFor="update-body">
            What changed?
            <textarea
              id="update-body"
              className="form-field"
              rows={5}
              maxLength={3000}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={busy}
            />
          </label>
          <Button
            className="mt-4"
            disabled={busy || !title.trim() || !body.trim()}
          >
            {busy ? "Publishing…" : "Publish to all learners"}
          </Button>
        </form>
      )}
    </PageFrame>
  );
}
