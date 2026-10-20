"use client";
import {pythonErrorGuidance} from '@/lib/learning/error-guidance';
import { practiceHints } from "@/lib/learning/practice-guidance";
import type { TutorContext } from '@/lib/ai/contract';
import {NathTutor} from '@/app/nath-tutor';
import {arena} from '@/lib/learning/arena';
import { useEffect, useId, useRef, useState } from "react";
import { Play, Square, CheckCheck, Download, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { courseLessons, type CodingDrill } from "@/lib/learning/curriculum";
import { pythonLiteral } from "@/lib/learning/python-literal";

type Result = {
  label: string;
  actual: string;
  expected: string;
  error: string | null;
  issues: string[];
  passed: boolean;
};
export function Drill({
  index,
  customDrill,
  initialDraft,
  initialRevision = 0,
  initialPassed = false,
  previewLabel,
  readOnly = false,
  tutorContext,
  onDirty,
  onBusy,
  onSave,
  onReport,
  onPassed,
}: {
  index: number;
  customDrill?: CodingDrill;
  initialDraft?: string | null;
  initialRevision?: number;
  initialPassed?: boolean;
  previewLabel?: string;
  readOnly?: boolean;
  tutorContext?: TutorContext;
  onDirty: (dirty: boolean) => void;
  onBusy?: (busy: boolean) => void;
  onSave?: (code: string, revision: number) => Promise<number>;
  onReport?: (
    results: Result[],
    code: string,
    revision: number,
  ) => Promise<number>;
  onPassed: () => void;
}) {
  const instance = useId();
  const editorId = `drill-code-${instance}`, titleId = `drill-title-${instance}`, helpId = `drill-help-${instance}`, inputId = `drill-input-${instance}`;
  const drill = customDrill ?? courseLessons[index].drill;
  const hints = practiceHints(drill);
  const contextId = customDrill
    ? arena.find(a => a.drill.id === customDrill.id)?.id ?? courseLessons.find(l => l.drill.id === customDrill.id)?.id
    : courseLessons[index].id;
  const [code, setCode] = useState(initialDraft ?? drill.starter);
  const [inputs, setInputs] = useState(drill.cases[0].inputs.join("\n"));
  const [phase, setPhase] = useState<"idle" | "loading" | "running">("idle");
  const [mode, setMode] = useState<"run" | "check">("run");
  const [results, setResults] = useState<Result[]>([]);
  const [message, setMessage] = useState("");
  const [localPassed, setPassed] = useState(false),
    [saving, setSaving] = useState(false),
    [dirty, setDirty] = useState(false),
    [saveMessage, setSaveMessage] = useState("");
  const worker = useRef<Worker | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedCode = useRef<string | null>(null);
  const revision = useRef(initialRevision);
  const [pendingPass, setPendingPass] = useState<{
    code: string;
    results: Result[];
  } | null>(null);
  function dispose() {
    if (timer.current) clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
  }
  useEffect(() => {
    if (initialPassed && !readOnly) onPassed();
    return () => dispose();
  }, []);
  const passed = initialPassed || localPassed;
  useEffect(() => {
    onBusy?.(phase !== "idle" || saving);
    return () => onBusy?.(false);
  }, [phase, saving]);
  useEffect(() => {
    onDirty(dirty);
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function save(value: string) {
    if (readOnly || !onSave) return;
    setSaving(true);
    setSaveMessage("");
    try {
      revision.current = await onSave(value, revision.current);
      setDirty(false);
      onDirty(false);
      setSaveMessage("Draft saved to your account.");
      return true;
    } catch (e) {
      setSaveMessage(
        e instanceof Error
          ? e.message
          : "Could not save. Download your code and retry.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }
  function edit(value: string) {
    setCode(value);
    setResults([]);
    setPendingPass(null);
    setMessage("");
    setSaveMessage("");
    setDirty(true);
  }
  async function savePass(attempt: { code: string; results: Result[] }) {
    setSaving(true);
    setMessage(readOnly ? "All local code tests passed. No result will be saved." : "All code tests passed. Saving your result…");
    try {
      if (!readOnly && onReport) {
        revision.current = await onReport(
          attempt.results,
          attempt.code,
          revision.current,
        );
        setDirty(false);
        onDirty(false);
        setSaveMessage("Tested code and drill result saved to your account.");
      }
      setPendingPass(null);
      setPassed(true);
      if (!readOnly) onPassed();
      setMessage(
        !readOnly && onReport
          ? "Coding drill passed and saved. Check the practice checklist for your next step."
          : "Drill passed in this preview.",
      );
    } catch (e) {
      setPendingPass(attempt);
      setMessage(
        "Code tests passed, but the result could not be saved. " +
          (e instanceof Error ? e.message : "Check your connection.") +
          " Use Retry saving result below.",
      );
    } finally {
      setSaving(false);
    }
  }
  function stop() {
    dispose();
    setPhase("idle");
    setMessage("Stopped. Your code is still here; edit it and run again.");
  }
  function execute(action: "run" | "check") {
    if (phase !== "idle") return;
    setMode(action);
    setResults([]);
    setMessage("");
    setPhase("loading");
    savedCode.current = code;
    const fail = (text: string) => {
      dispose();
      setPhase("idle");
      setMessage(text);
    };
    try {
      if (!worker.current)
        worker.current = new Worker("/drills/python-worker.js");
      timer.current = setTimeout(
        () =>
          fail(
            "Python took too long to load. Check your connection and try again. Your code is still in the editor; download it before leaving.",
          ),
        90000,
      );
      worker.current.onerror = () =>
        fail(
          "Python could not start in this browser. Try again or download your code to run it locally.",
        );
      worker.current.onmessage = async ({ data }) => {
        if (data.type === "running") {
          if (timer.current) clearTimeout(timer.current);
          setPhase("running");
          timer.current = setTimeout(
            () =>
              fail(
                "Execution stopped after 8 seconds. Check for a loop that never ends, then try again.",
              ),
            8000,
          );
        } else {
          if (timer.current) clearTimeout(timer.current);
          setPhase("idle");
          if (data.type === "error") {
            fail("Python could not run: " + data.error);
            return;
          }
          setResults(data.results || []);
          if (data.error) {
            setMessage(data.error);
            return;
          }
          if (action === "check") {
            const total = data.results.length,
              good = data.results.filter((r: Result) => r.passed).length;
            setMessage(
              good === total && total > 0
                ? "Drill passed. Explain why your code works, then continue."
                : drill.id === "first-hello-v1"
                  ? data.results[0]?.actual === ""
                    ? "No text was displayed. Type the requested message between the quotation marks, then check again."
                    : "Your message does not match yet. Check the spelling, capital letter and spaces inside the quotation marks, then try again."
                : good +
                    " of " +
                    total +
                    " tests passed. Review the results, change your code and try again.",
            );
            if (good === total && total > 0) {
              await savePass({
                code: savedCode.current ?? code,
                results: data.results,
              });
            }
          } else
            setMessage("Run complete. Use Check drill to test every case.");
        }
      };
      worker.current.postMessage({
        customDrill,
        id: drill.id,
        code,
        mode: action,
        inputs: inputs.replace(/\r/g, "").split("\n"),
      });
    } catch {
      fail(
        "This browser could not open the Python runner. Download your code to keep practising locally.",
      );
    }
  }
  function download() {
    const setup = Object.entries(drill.cases[0].setup)
      .map(([name, value]) => name + " = " + pythonLiteral(value))
      .join("\n");
    const downloadCode =
      (setup ? "# Example values for a local run\n" + setup + "\n\n" : "") +
      code;
    const url = URL.createObjectURL(
      new Blob([downloadCode], { type: "text/x-python" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = drill.id + ".py";
    a.click();
    setSaveMessage("Code downloaded to this device. This does not save your account draft; use Save draft before leaving.");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const busy = phase !== "idle" || saving;
  return (
    <section
      id={readOnly ? `coding-drill-${instance}` : "coding-drill"}
      tabIndex={-1}
      className="drill-panel scroll-mt-40"
      aria-labelledby={titleId}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">HANDS-ON DRILL</p>
        <span className={passed ? "text-emerald-300" : "text-slate-300"}>
          {previewLabel || (passed
            ? "Previously passed · practise again"
            : "Required for new checkpoints")}
        </span>
      </div>
      <h2 id={titleId} className="mt-3 text-2xl font-bold">
        {drill.title}
      </h2>
      <p className="mt-3 leading-7 text-slate-300">{drill.brief}</p>
      <div className="mt-4"><NathTutor readOnly={readOnly} scope="practice" context={{skill:'python',lessonId:contextId,title:drill.title,challenge:drill.brief,hints,...tutorContext,draft:code}}/></div>
      <details className="mt-4 rounded-xl border border-foreground/10 p-4">
        <summary className="cursor-pointer font-medium">
          See the {drill.cases.length} test cases
        </summary>
        <div className="mt-3 space-y-3">
          {drill.cases.map((c) => (
            <div key={c.label}>
              <b className="text-sm text-cyan-200">{c.label}</b>
              {c.functionCheck && (
                <pre className="mt-2 overflow-auto rounded-lg bg-[var(--code-bg)] p-3 text-sm">
                  {c.functionCheck.name +
                    "(" +
                    c.functionCheck.args.map(pythonLiteral).join(", ") +
                    ")"}
                </pre>
              )}
              {Object.keys(c.setup).length > 0 && (
                <pre className="mt-2 overflow-auto rounded-lg bg-[var(--code-bg)] p-3 text-sm">
                  {Object.entries(c.setup)
                    .map(([name, value]) => name + " = " + pythonLiteral(value))
                    .join("\n")}
                </pre>
              )}
              <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-[var(--code-bg)] p-3 text-sm">
                {c.expected}
              </pre>
            </div>
          ))}
        </div>
      </details>
      <div className="mt-5 overflow-hidden rounded-2xl border border-cyan-300/20 bg-[var(--code-bg)]">
        <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-3">
          <label
            htmlFor={editorId}
            className="font-mono text-sm text-cyan-200"
          >
            drill.py
          </label>
          <span className="text-sm text-slate-400">Python 3</span>
        </div>
        <textarea
          id={editorId}
          value={code}
          onChange={(e) => edit(e.target.value)}
          disabled={busy}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={drill.beginner ? 5 : 14}
          maxLength={16000}
          aria-describedby={helpId}
          className={"drill-editor" + (drill.beginner ? " min-h-[160px]" : "")}
        />
      </div>
      {drill.beginner ? (
        <p
          id={helpId}
          className="mt-3 text-sm leading-6 text-slate-300"
        >
          1. Type or change the code. 2. Choose Run code. 3. Find Your output
          below. Use Check drill when the result matches the task.
        </p>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                const field = document.getElementById(
                  editorId,
                ) as HTMLTextAreaElement | null;
                if (field) {
                  const start = field.selectionStart,
                    end = field.selectionEnd;
                  edit(code.slice(0, start) + "    " + code.slice(end));
                  requestAnimationFrame(() => {
                    field.focus();
                    field.setSelectionRange(start + 4, start + 4);
                  });
                }
              }}
            >
              Insert 4 spaces
            </Button>
            <p id={helpId} className="text-sm text-slate-400">
              Use four spaces for indentation. Tab moves to the next control.
            </p>
          </div>
          <label
            htmlFor={inputId}
            className="mb-2 mt-5 block text-sm font-medium"
          >
            Input for Run code (one value per line)
          </label>
          <textarea
            id={inputId}
            value={inputs}
            onChange={(e) => setInputs(e.target.value)}
            disabled={busy}
            rows={2}
            className="w-full rounded-xl border border-foreground/15 bg-[var(--code-bg)] p-3 font-mono text-base"
            placeholder="For input() exercises only"
          />
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Run code uses the first case’s supplied variables and your input
            above. Check drill uses all listed cases automatically. input()
            prompts are omitted so you can compare the printed results.
          </p>
        </>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          disabled={busy || !code.trim()}
          onClick={() => execute("run")}
          variant="outline"
        >
          <Play size={16} />
          Run code
        </Button>
        <Button
          disabled={busy || !code.trim()}
          onClick={() => execute("check")}
          className="bg-cyan-300 text-primary-foreground hover:bg-cyan-200"
        >
          <CheckCheck size={17} />
          Check drill
        </Button>
        {phase !== "idle" && (
          <Button onClick={stop} variant="outline">
            <Square size={16} />
            Stop
          </Button>
        )}
        {onSave && !readOnly && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void save(code)}
          >
            {saving ? "Saving…" : "Save draft"}
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" disabled={busy}>
              Reset
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-card">
            <AlertDialogHeader>
              <AlertDialogTitle>Reset the editor?</AlertDialogTitle>
              <AlertDialogDescription>
                This replaces the code in this editor with the starter. Download
                your work first if you want to keep it. Your saved account draft
                stays unchanged until you save again.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction onClick={() => edit(drill.starter)}>
                Reset code
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="ghost" onClick={download}>
          <Download size={16} />
          Download code
        </Button>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-400">
        Python loads on your first run (about 14 MB). Your code runs on this
        device.{" "}
        {drill.beginner
          ? "No installation is needed. Use Stop if you need to interrupt a run."
          : "This editor supports core Python and selected text/collection methods. Imports, files, classes and external services require the local exercises. The browser drill checks only its stated task."}
      </p>
      <div
        role="status"
        aria-live="polite"
        className="mt-4 whitespace-pre-wrap text-base text-cyan-100"
      >
        {phase === "loading"
          ? "Loading Python… you can stop at any time."
          : phase === "running"
            ? "Running your code…"
            : message}
      </div>
      {pendingPass && (
        <Button
          className="mt-3"
          disabled={busy}
          onClick={() => void savePass(pendingPass)}
        >
          Retry saving result
        </Button>
      )}
      {results.length > 0 && (
        <div className="mt-4 space-y-3">
          {results.map((r, i) => (
            <div
              key={i}
              className={
                "rounded-xl border p-4 " +
                (r.passed ? "border-emerald-300/25" : "border-orange-300/30")
              }
            >
              <b>
                {mode === "check"
                  ? r.passed
                    ? "Passed · "
                    : "Needs work · "
                  : ""}
                {r.label}
              </b>
              <p className="mt-3 text-sm text-slate-400">Your output</p>
              <pre className="drill-output">{r.actual || "(no output)"}</pre>
              {r.error && (
                <div><pre className="drill-output text-orange-200">{r.error}</pre>{pythonErrorGuidance(r.error).length>0&&<div className="mt-3 rounded-lg border border-cyan-300/20 p-3"><p className="font-semibold">Read the error, then try one small check</p><ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">{pythonErrorGuidance(r.error).map(hint=><li key={hint}>{hint}</li>)}</ul><p className="mt-2 text-xs text-slate-300">Local reading prompts, not a verified diagnosis or generated solution.</p></div>}</div>
              )}
              {r.issues.map((issue) => (
                <p key={issue} className="mt-2 text-sm text-orange-200">
                  {issue}
                </p>
              ))}
              {mode === "check" && !r.passed && (
                <>
                  <p className="mt-3 text-sm text-slate-400">Expected output</p>
                  <pre className="drill-output">{r.expected}</pre>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="mt-5 space-y-2">
        {hints.map((hint, i) => (
          <details
            key={hint}
            className="rounded-xl border border-foreground/10 p-4"
          >
            <summary className="cursor-pointer font-medium">
              <Lightbulb className="mr-2 inline text-amber-200" size={17} />
              Hint {i + 1}
            </summary>
            <p className="mt-3 leading-7 text-slate-300">{hint}</p>
          </details>
        ))}
      </div>
      <p role="status" className="mt-4 text-sm text-cyan-200">
        {saveMessage ||
          (dirty
            ? "Unsaved changes. Save or download your draft before leaving."
            : "")}
      </p>
      <p className="mt-4 text-sm leading-6 text-slate-400">
        {onSave && !readOnly
          ? "Use Save draft to keep edits in your account; passing Check drill also saves your draft."
          : "Preview drafts last for this session. Download your code to keep it."}{" "}
        These practice checks run in your browser and are not a verified
        assessment or project review.
      </p>
    </section>
  );
}
