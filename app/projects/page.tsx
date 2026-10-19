"use client";
import {GuidedProjectPlan} from '@/components/guided-project';
import {NathTutor} from '@/app/nath-tutor';
import {AccessNotice} from "@/components/access-notice";
import { useEffect, useRef, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { clientAPI } from "@/lib/client-api";
import {
  emptyProject,
  type ProjectContent,
  type ProjectWorkspace,
} from "@/lib/projects";
import { SubmissionView } from "./submission-view";
const fields = [
  ["code", "Project source or supporting artifact", 16000, 12],
  [
    "repository",
    "Repository or project link (HTTPS; use a commit link when possible)",
    2000,
    1,
  ],
  ["readme", "README: how to run and design decisions", 6000, 6],
  ["tests", "Test results: inputs, expected and actual results", 6000, 6],
  ["reflection", "What you learned, limitations and any help used", 3000, 5],
] as const;
export default function Projects() {
  const [data, setData] = useState<ProjectWorkspace | null>(null),
    [content, setContent] = useState<ProjectContent>(emptyProject),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [confirmed, setConfirmed] = useState(false),
    [page, setPage] = useState(0),
    [moduleId, setModuleId] = useState("");
  const submissionId = useRef<string | null>(null);
  async function load(id: string, n = 0) {
    setLoading(true);
    setError("");
    try {
      const d = await clientAPI<ProjectWorkspace>(
        "/api/v1/projects?module=" + encodeURIComponent(id) + "&page=" + n,
      );
      setData(d);
      if (!dirty) setContent(d.draft.content);
      setPage(n);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your project.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const id =
      new URLSearchParams(location.search).get("module") ||
      "python-foundations-1";
    setModuleId(id);
    void load(id);
  }, []);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function save(submit = false) {
    if (!data) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let d = data;
      if (dirty || !submit) {
        d = await clientAPI<ProjectWorkspace>("/api/v1/projects", {
          action: "draft",
          moduleId,
          content,
          revision: data.draft.revision,
        });
        setData(d);
        setContent(d.draft.content);
        setDirty(false);
        setPage(0);
      }
      if (submit) {
        submissionId.current ??= crypto.randomUUID();
        d = await clientAPI<ProjectWorkspace>("/api/v1/projects", {
          action: "submit",
          moduleId,
          revision: d.draft.revision,
          id: submissionId.current,
          confirmOwnWork: confirmed,
        });
        setData(d);
        setPage(0);
        submissionId.current = null;
        setConfirmed(false);
      }
      setNotice(
        submit
          ? "Submitted for review. You will receive an on-site notification when feedback is ready."
          : "Project draft saved to your account.",
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save. Your work is still in the editor.",
      );
    } finally {
      setBusy(false);
    }
  }
  function download() {
    const blob = new Blob([JSON.stringify({ moduleId, ...content }, null, 2)], {
        type: "application/json",
      }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = moduleId + "-project-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const pending = data?.pending;
  return (
    <PageFrame>{moduleId&&<AccessNotice id={moduleId}/>}
      {data&&<NathTutor scope="project" context={{skill:data.skillId??'python',lessonId:moduleId,title:data.title,concept:data.brief,challenge:data.brief,rubric:data.rubric,draft:JSON.stringify(content)}}/>}
      <a
        href={data?.briefHref || "/practice?view=project&module=" + moduleId}
        className="text-primary underline"
      >
        ← Project brief and practice
      </a>
      <p className="eyebrow mt-7">YOUR PROJECT WORKSPACE</p>
      <h1 className="mt-3 text-3xl font-bold">
        {data?.title || "Build something you can explain"}
      </h1>
      {error && (
        <div className="panel mt-5" role="alert">
          <p>{error}</p>
          <Button
            className="mt-3"
            variant="outline"
            disabled={busy || loading || dirty}
            onClick={() => void load(moduleId)}
          >
            Reload saved project
          </Button>
          {dirty && (
            <p className="mt-2 text-sm">
              Download your draft before refreshing the page to compare with
              work saved elsewhere.
            </p>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="panel mt-5 border-primary/30">
          {notice}
        </p>
      )}
      {loading && !data && (
        <p role="status" className="mt-6">
          Loading your project…
        </p>
      )}
      {data && (
        <div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <GuidedProjectPlan moduleId={moduleId}/>
            <section className="panel">
              <h2 className="text-xl font-semibold">Project draft</h2>
              <p className="mt-3 text-muted-foreground">
                Paste your source or add a repository link. Keep larger projects
                in your repository. Your draft and submission history are
                private to you and the owner.
              </p>
              {data.draft.revision > 0 && <div className="mt-4 rounded-xl border p-4"><p className="text-sm leading-7">Remove this saved draft without removing submitted versions, review history, checkpoints or XP. Download useful work first.</p><Button variant="outline" className="mt-3" disabled={busy || loading} onClick={async () => { if (!window.confirm('Remove your saved draft and clear the current editor? Download useful changes first. Submitted and reviewed versions remain unchanged.')) return; setBusy(true); setError(''); try { await clientAPI('/api/v1/evidence', {method:'POST',body:JSON.stringify({action:'delete_project_draft',confirm:true,moduleId,revision:data.draft.revision})}); setContent(emptyProject); setDirty(false); setNotice('Your saved draft was removed. Submitted versions, reviews, progress and XP are unchanged.'); await load(moduleId); } catch(e) {setError(e instanceof Error?e.message:'Could not remove the draft.');} finally {setBusy(false);} }}>Remove saved draft</Button></div>}
              {!data.canEdit && (
                <p className="my-4">
                  Choose the project’s primary skill and finish the earlier lesson checkpoints to
                  unlock this workspace.{" "}
                  <a href={data.briefHref} className="text-primary underline">
                    View learning progress
                  </a>
                </p>
              )}
              <fieldset
                disabled={!data.canEdit || busy || loading}
                className="mt-5 space-y-5"
              >
                {fields.map(([key, label, max, rows]) => (
                  <div key={key}>
                    <label
                      htmlFor={"project-" + key}
                      className="block font-medium"
                    >
                      {key === "code" ? data.artifactLabel || label : label}
                      {data.beginner && (key === "readme" || key === "tests")
                        ? " (optional for Start Here)"
                        : ""}
                    </label>
                    <textarea
                      id={"project-" + key}
                      rows={rows}
                      maxLength={max}
                      value={content[key]}
                      spellCheck={key !== "code"}
                      autoCapitalize={key === "code" || key === "repository" ? "off" : "sentences"}
                      autoCorrect={key === "code" || key === "repository" ? "off" : "on"}
                      onChange={(e) => {
                        setContent((c) => ({ ...c, [key]: e.target.value }));
                        setDirty(true);
                        setNotice("");
                        submissionId.current = null;
                      }}
                      className={
                        "mt-2 w-full rounded-xl border border-border bg-background p-3 text-base leading-6 " +
                        (key === "code" ? "font-mono" : "")
                      }
                    />
                    <p className="mt-1 text-right text-sm text-muted-foreground">
                      {content[key].length.toLocaleString()} /{" "}
                      {max.toLocaleString()}
                    </p>
                  </div>
                ))}
              </fieldset>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  disabled={busy || loading || !data.canEdit}
                  onClick={() => void save()}
                >
                  {busy ? "Saving…" : "Save draft"}
                </Button>
                <Button variant="outline" onClick={download}>
                  Download draft backup
                </Button>
              </div>
              <div className="mt-6 border-t border-border pt-5">
                <p className="mb-4 text-sm leading-6 text-muted-foreground">
                  {pending
                    ? "A submitted version is waiting for review. You can keep editing your draft while you wait."
                    : !data.canSubmit
                      ? "Finish the required lessons, assessments and any milestone challenge before submitting. You can save your draft once this workspace unlocks."
                      : "Ready to submit? Include your own explanation and meaningful test results. The reviewer will assess the submitted version against the rubric."}
                </p>
                {!data.canSubmit && (
                  <p className="mb-4">
                    <a href={data.briefHref} className="text-primary underline">
                      Check my learning requirements
                    </a>
                  </p>
                )}
                <label className="flex items-start gap-3">
                  <Checkbox
                    checked={confirmed}
                    disabled={busy || pending || !data.canSubmit}
                    onCheckedChange={(v) => setConfirmed(v === true)}
                    className="mt-1"
                  />
                  <span>
                    This is my own work, and I have explained any tools, sources
                    or assistance I used.
                  </span>
                </label>
                <Button
                  className="mt-4"
                  disabled={
                    busy || loading || pending || !confirmed || !data.canSubmit
                  }
                  onClick={() => void save(true)}
                >
                  Submit for owner review
                </Button>
              </div>
            </section>
            <section className="panel">
              <div className="flex flex-wrap justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  Submissions and feedback
                </h2>
                <Button
                  variant="outline"
                  disabled={busy || loading || dirty}
                  onClick={() => void load(moduleId, page)}
                >
                  Refresh reviews
                </Button>
              </div>
              {!data.submissions.length ? (
                <p className="mt-4 text-muted-foreground">
                  No submissions yet. Your first version will appear here after
                  you submit.
                </p>
              ) : (
                data.submissions.map((s) => (
                  <article
                    key={s.id}
                    className="mt-5 rounded-xl border border-border p-4"
                  >
                    <SubmissionView submission={s} />
                  </article>
                ))
              )}
              <div className="mt-5 flex gap-3">
                <Button
                  variant="outline"
                  disabled={page === 0 || loading || busy || dirty}
                  onClick={() => void load(moduleId, page - 1)}
                >
                  Previous versions
                </Button>
                <Button
                  variant="outline"
                  disabled={!data.hasMore || loading || busy || dirty}
                  onClick={() => void load(moduleId, page + 1)}
                >
                  Older versions
                </Button>
              </div>
            </section>
          </div>
          <aside className="panel xl:sticky xl:top-24">
            <p className="eyebrow">BUILD → EXPLAIN → IMPROVE</p>
            <h2 className="mt-3 text-xl font-semibold">Your project brief</h2>
            <p className="mt-4 leading-7">{data.brief}</p>
            <h3 className="mt-6 font-semibold">Review criteria</h3>
            <ul className="mt-3 space-y-3 text-sm leading-6">
              {data.rubric.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-muted-foreground">
              Approval records an owner review of this version. It does not
              issue a professional certification. Never include passwords, API
              keys or private customer data.
            </p>
          </aside>
        </div>
      )}
    </PageFrame>
  );
}
