"use client";
import { useEffect, useState } from "react";
import { courseLessons, requiredMask } from "@/lib/learning/curriculum";
import { Button } from "@/components/ui/button";
import {NathTutor} from '@/app/nath-tutor';

export function DeepLesson({
  index,
  section,
  initialMask = 0,
  onCheck,
  onPracticePassed,
  onProgress,
  onBusy,
}: {
  index: number;
  section: "learn" | "practice";
  initialMask?: number;
  onCheck?: (question: number, answer: string) => Promise<void>;
  onPracticePassed: () => void;
  onProgress?: (mask: number) => void;
  onBusy?: (busy: boolean) => void;
}) {
  const lesson = courseLessons[index].content,
    beginner = !!courseLessons[index].drill.beginner;
  const [answers, setAnswers] = useState<string[]>(lesson.checks.map(() => ""));
  const [passed, setPassed] = useState<number[]>(
    lesson.checks.flatMap((_, i) => (initialMask & (1 << i) ? [i] : [])),
  );
  const [messages, setMessages] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setPassed((previous) => {
      const next = [
        ...new Set([
          ...previous,
          ...lesson.checks.flatMap((_, i) =>
            initialMask & (1 << i) ? [i] : [],
          ),
        ]),
      ];
      return next.length === previous.length ? previous : next;
    });
    if (initialMask === requiredMask(index)) onPracticePassed();
  }, [initialMask, index]);
  async function check(i: number) {
    const normalize = (s: string) =>
      s
        .replace(/\r/g, "")
        .split("\n")
        .map((x) => x.trim())
        .join("\n")
        .trim();
    setBusy(true);
    onBusy?.(true);
    try {
      if (onCheck) await onCheck(i, answers[i] || "");
      else if (
        normalize(answers[i] || "") !== normalize(lesson.checks[i].answer)
      )
        throw new Error(lesson.checks[i].hint);
      const next = [...new Set([...passed, i])];
      setPassed(next);
      setMessages((m) => ({ ...m, [i]: "Correct. " + lesson.checks[i].why }));
      onProgress?.(next.reduce((mask, question) => mask | (1 << question), 0));
      if (next.length === lesson.checks.length) onPracticePassed();
    } catch (e) {
      setMessages((m) => ({
        ...m,
        [i]: e instanceof Error ? e.message : "Could not save. Please retry.",
      }));
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }
  return (
    <div className="deep-content">
      <NathTutor scope={section==='practice'?'practice':'lesson'} context={{skill:'python',lessonId:courseLessons[index].id,title:courseLessons[index].lesson.title,concept:courseLessons[index].lesson.intro,hints:courseLessons[index].drill.hints,challenge:courseLessons[index].drill.brief}}/>
      {section === "learn" && (
        <>
          <section className="lesson">
            {lesson.sections.map((s) => (
              <div key={s.title}>
                <h2>{s.title}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ))}
          </section>
          <section className="lesson">
            <h2>Worked examples, step by step</h2>
            <p>
              {beginner
                ? "Predict the output first. You can try the example in the Practice editor and compare."
                : "Predict the output first. Then run the example in your own Python file and compare."}
            </p>
            {lesson.examples.map((e) => (
              <div key={e.title} className="example-block">
                <h3>{e.title}</h3>
                <pre>
                  <code>{e.code}</code>
                </pre>
                <p className="output-label">Expected output</p>
                <pre className="expected-output">{e.output}</pre>
                <ol>
                  {e.walk.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
          <section className="lesson">
            <h2>Common mistakes and how to catch them</h2>
            <ul>
              {lesson.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        </>
      )}
      {section === "practice" && (
        <>
          <section className="lesson practice-section">
            <p className="eyebrow">PRACTISE WITH SUPPORT</p>
            <h2>Guided classwork</h2>
            <p>{lesson.guided.task}</p>
            <p>
              Work in your editor. Try first, reveal one hint at a time, and
              only compare with the worked solution after you have made an
              attempt.
            </p>
            {lesson.guided.hints.map((h, i) => (
              <details key={h}>
                <summary>Hint {i + 1}</summary>
                <p>{h}</p>
              </details>
            ))}
            <details>
              <summary>Compare with the worked solution</summary>
              <pre>
                <code>{lesson.guided.solution}</code>
              </pre>
              <p className="output-label">Expected result</p>
              {"inputs" in lesson.guided && lesson.guided.inputs && (
                <p>
                  Example input: {lesson.guided.inputs.join(", ")}. The output
                  below excludes the characters and newline echoed by your
                  terminal when you type.
                </p>
              )}
              <pre>{lesson.guided.output}</pre>
              <p>
                Explain each line, then close this solution and reproduce the
                approach from memory.
              </p>
            </details>
          </section>
          <section className="lesson practice-section">
            <p className="eyebrow">WORK INDEPENDENTLY</p>
            <h2>Your assignment</h2>
            <p>{lesson.assignment}</p>
            <h3>Review your work</h3>
            <ul>
              {lesson.rubric.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="assessment-note">
              {beginner
                ? "The coding drill checks its specific task. You can use the same editor for your own version, then download it to keep it."
                : "Use the coding drill below for automated feedback on its specific task. Complete this separate assignment in your own editor and review it using the rubric."}
            </p>
          </section>
          <section
            id="reasoning-checks"
            tabIndex={-1}
            className="lesson practice-section scroll-mt-40"
          >
            <p className="eyebrow">SEPARATE REQUIREMENT · WRITTEN REASONING</p>
            <h2>Output and debugging practice</h2>
            <p>
              Passing the coding drill does not complete these written answers.
              Pass all {lesson.checks.length} checks here, the coding drill and
              the question in the Checkpoint step to unlock the next lesson.
              Checks compare your written answer with the expected result; they
              do not run Python code.
            </p>
            {lesson.checks.map((q, i) => (
              <div key={q.prompt} className="example-block">
                <label htmlFor={"practice-" + i}>
                  <b>
                    {i + 1}. {q.prompt}
                  </b>
                </label>
                {"code" in q && q.code && (
                  <pre>
                    <code>{q.code}</code>
                  </pre>
                )}
                <textarea
                  id={"practice-" + i}
                  rows={3}
                  value={answers[i] || ""}
                  placeholder="Type your answer; use a new line for each output line."
                  onChange={(e) =>
                    setAnswers((a) =>
                      a.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                  className="mt-3 w-full rounded-xl border border-foreground/15 bg-[var(--code-bg)] p-3 font-mono text-base"
                  aria-describedby={"practice-result-" + i}
                />
                <Button
                  className="mt-2"
                  onClick={() => check(i)}
                  disabled={busy || !answers[i]?.trim()}
                >
                  Check reasoning
                </Button>
                <p
                  id={"practice-result-" + i}
                  role="status"
                  className="text-sm"
                >
                  {messages[i] ||
                    (passed.includes(i) ? "Previously passed." : "")}
                </p>
              </div>
            ))}
          </section>
        </>
      )}
      {section === "learn" && (
        <section className="lesson">
          <h2>Recall before moving on</h2>
          <p>
            Close the examples. Explain the key idea in your own words, write a
            small example from a blank file, and change one input to predict how
            the result changes. If you cannot do that yet, revisit the worked
            example and repeat the classwork.
          </p>
          <h3>Further reading from Python's documentation</h3>
          <ul>
            {lesson.sources.map(([label, url]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm">
            Written for Python 3. Content reviewed September 2026. The practice
            duration includes coding and debugging, not just reading.
          </p>
        </section>
      )}
    </div>
  );
}
