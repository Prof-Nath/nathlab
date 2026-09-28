import type { ProjectSubmission } from "@/lib/projects";
import { projectStatuses } from "@/lib/projects";
export function SubmissionView({
  submission: s,
}: {
  submission: ProjectSubmission;
}) {
  return (
    <div className="space-y-4">
      <p className="font-semibold">
        {projectStatuses[s.status]} ·{" "}
        <time dateTime={s.created_at}>
          {new Date(s.created_at).toLocaleDateString()}
        </time>
      </p>
      {s.content.repository && (
        <p>
          <a
            href={s.content.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-primary underline"
          >
            Open submitted repository ↗
          </a>
        </p>
      )}
      {(
        [
          ["code", "Source code"],
          ["readme", "README / how to run"],
          ["tests", "Test results"],
          ["reflection", "Reflection and assistance"],
        ] as const
      ).map(
        ([key, label]) =>
          s.content[key] && (
            <details key={key} className="rounded-xl border border-border p-4">
              <summary className="cursor-pointer font-semibold">
                {label}
              </summary>
              <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-background p-3 text-sm leading-6">
                {s.content[key]}
              </pre>
            </details>
          ),
      )}
      {s.reviewed_at && (
        <div className="rounded-xl border border-primary/30 p-4">
          <h3 className="font-semibold">Reviewer feedback</h3>
          <p className="mt-3 whitespace-pre-wrap leading-7">{s.feedback}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {s.rubric.map((r, i) => (
              <li key={i}>
                {s.review_checks[i] ? "✓ Met: " : "Needs work: "}
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
