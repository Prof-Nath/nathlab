"use client";
import { useEffect, useRef, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { clientAPI } from "@/lib/client-api";
import { milestone7 } from "@/lib/learning/milestone-7";
import { pathModules } from "@/lib/paths/catalog";
import { modules } from "@/lib/learning/curriculum";
import { projectStatuses, type ProjectSubmission } from "@/lib/projects";
import { SubmissionView } from "@/app/projects/submission-view";
type Inbox = {
  items: Pick<
    ProjectSubmission,
    "id" | "module_id" | "status" | "created_at" | "name"
  >[];
  hasMore: boolean;
  counts: { status: string; n: number }[];
};
export default function ReviewProjects() {
  const [inbox, setInbox] = useState<Inbox | null>(null),
    [selected, setSelected] = useState<ProjectSubmission | null>(null),
    [filter, setFilter] = useState("submitted"),
    [page, setPage] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [checks, setChecks] = useState<boolean[]>([]),
    [feedback, setFeedback] = useState("");
  const reviewId = useRef<string | null>(null);
  async function refresh(status = filter, n = page) {
    setBusy(true);
    setError("");
    try {
      setInbox(
        await clientAPI<Inbox>(
          "/api/v1/projects?owner=1&status=" + status + "&page=" + n,
        ),
      );
      setFilter(status);
      setPage(n);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load project reviews.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const unsavedReview =
    selected?.status === "submitted" &&
    (feedback !== selected.feedback ||
      checks.some((v, i) => v !== (selected.review_checks[i] || false)));
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (unsavedReview) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsavedReview]);
  async function open(id: string) {
    if (
      unsavedReview &&
      !window.confirm(
        "Discard this unsaved review and open another submission?",
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const s = await clientAPI<ProjectSubmission>(
        "/api/v1/projects?owner=1&id=" + id,
      );
      setSelected(s);
      setChecks(s.rubric.map((_, i) => s.review_checks[i] || false));
      setFeedback(s.feedback);
      reviewId.current = null;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load submission.");
    } finally {
      setBusy(false);
    }
  }
  async function review(status: "approved" | "changes_requested") {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      reviewId.current ??= crypto.randomUUID();
      await clientAPI("/api/v1/projects", {
        action: "review",
        id: selected.id,
        reviewId: reviewId.current,
        status,
        checks,
        feedback,
      });
      const s = await clientAPI<ProjectSubmission>(
        "/api/v1/projects?owner=1&id=" + selected.id,
      );
      setSelected(s);
      setInbox(
        await clientAPI<Inbox>(
          "/api/v1/projects?owner=1&status=" + filter + "&page=" + page,
        ),
      );
      setNotice("Review saved. The learner has an on-site notification.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the review.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageFrame>
      <a href="/admin" className="text-primary underline">
        ← Owner dashboard
      </a>
      <p className="eyebrow mt-7">PROJECT REVIEWS</p>
      <h1 className="mt-3 text-3xl font-bold">
        Review the work behind the progress.
      </h1>
      {error && (
        <p role="alert" className="panel mt-5">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="panel mt-5">
          {notice}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Select
          value={filter}
          disabled={busy}
          onValueChange={(v) => void refresh(v, 0)}
        >
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries({ ...projectStatuses, all: "All submissions" }).map(
              ([v, label]) => (
                <SelectItem key={v} value={v}>
                  {label}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => void refresh()}
        >
          {busy ? "Loading…" : "Refresh inbox"}
        </Button>
      </div>
      {inbox && (
        <>
          <div className="mt-5 flex flex-wrap gap-5 text-sm">
            {Object.entries(projectStatuses).map(([key, label]) => (
              <p key={key}>
                <strong>
                  {inbox.counts.find((c) => c.status === key)?.n || 0}
                </strong>{" "}
                {label.toLowerCase()}
              </p>
            ))}
          </div>
          <div className="mt-6 grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
            <section className="panel">
              <h2 className="font-semibold">Submitted versions</h2>
              {!inbox.items.length && (
                <p className="mt-4 text-muted-foreground">
                  No submissions match this filter.
                </p>
              )}
              <div className="mt-4 space-y-3">
                {inbox.items.map((s) => (
                  <button
                    key={s.id}
                    disabled={busy}
                    onClick={() => void open(s.id)}
                    className={
                      "w-full rounded-xl border p-4 text-left " +
                      (selected?.id === s.id
                        ? "border-primary bg-primary/5"
                        : "border-border")
                    }
                  >
                    <span className="block font-semibold">{s.name}</span>
                    <span className="mt-1 block text-sm">
                      {s.module_id === milestone7.id
                        ? milestone7.title
                        : modules.find((m) => m.id === s.module_id)
                            ?.projectTitle ||
                          pathModules.find((m) => m.id === s.module_id)?.projectTitle ||
                          s.module_id}
                    </span>
                    <span className="mt-2 block text-sm text-muted-foreground">
                      {projectStatuses[s.status]} ·{" "}
                      {new Date(s.created_at).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-5 flex gap-2">
                <Button
                  variant="outline"
                  disabled={busy || page === 0}
                  onClick={() => void refresh(filter, page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={busy || !inbox.hasMore}
                  onClick={() => void refresh(filter, page + 1)}
                >
                  Next
                </Button>
              </div>
            </section>
            <section className="panel min-w-0">
              {!selected ? (
                <p className="text-muted-foreground">
                  Choose a submission to inspect the learner’s code, explanation
                  and test results.
                </p>
              ) : (
                <>
                  <h2 className="mb-5 text-2xl font-semibold">
                    {selected.module_id === milestone7.id
                      ? milestone7.title
                      : modules.find((m) => m.id === selected.module_id)
                          ?.projectTitle ||
                        pathModules.find((m) => m.id === selected.module_id)?.projectTitle ||
                        selected.module_id}
                  </h2>
                  <SubmissionView submission={selected} />
                  {selected.status === "submitted" && (
                    <fieldset
                      disabled={busy}
                      className="mt-6 border-t border-border pt-5"
                    >
                      <legend className="pt-5 font-semibold">
                        Review against the submitted rubric
                      </legend>
                      <p className="my-3 text-sm text-muted-foreground">
                        Inspect the work before marking a criterion met.
                        External links and code are learner-supplied; code is
                        displayed here and is not executed.
                      </p>
                      <div className="space-y-4">
                        {selected.rubric.map((r, i) => (
                          <label key={i} className="flex items-start gap-3">
                            <Checkbox
                              checked={checks[i]}
                              onCheckedChange={(v) => {
                                setChecks((old) =>
                                  old.map((x, j) => (j === i ? v === true : x)),
                                );
                                reviewId.current = null;
                              }}
                              className="mt-1"
                            />
                            <span>{r}</span>
                          </label>
                        ))}
                      </div>
                      <label
                        htmlFor="project-review"
                        className="mt-6 block font-semibold"
                      >
                        Useful feedback and next steps
                      </label>
                      <textarea
                        id="project-review"
                        rows={7}
                        maxLength={4000}
                        value={feedback}
                        onChange={(e) => {
                          setFeedback(e.target.value);
                          reviewId.current = null;
                        }}
                        className="mt-2 w-full rounded-xl border border-border bg-background p-3"
                      />
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Button
                          variant="outline"
                          disabled={busy || !feedback.trim()}
                          onClick={() => void review("changes_requested")}
                        >
                          Request changes
                        </Button>
                        <Button
                          disabled={
                            busy || !feedback.trim() || !checks.every(Boolean)
                          }
                          onClick={() => void review("approved")}
                        >
                          Approve this version
                        </Button>
                      </div>
                    </fieldset>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}
    </PageFrame>
  );
}
