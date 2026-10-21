"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLearning } from "@/lib/learning/use-learning";
import { skillById } from "@/lib/learning/catalog";
import { hasPath, pathFor } from "@/lib/paths/catalog";
export function FocusChoice({ skill }: { skill: string }) {
  const { data, loading, error, reload, mutate } = useLearning(),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const selected = data?.state?.primary_skill === skill,
    current = skillById(data?.state?.primary_skill),
    s = skillById(skill)!;
  async function choose() {
    setBusy(true);
    setMessage("");
    try {
      await mutate({ action: "focus", skill });
      window.location.assign("/dashboard");
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not save your choice.",
      );
      setBusy(false);
    }
  }
  return (
    <section className="panel border-cyan-300/25">
      <p className="eyebrow">YOUR PRIMARY PATH</p>
      <h2 className="mt-3 text-2xl font-semibold">
        {selected ? "This is your focus" : "Focus on " + s.name}
      </h2>
      <p className="mt-3 leading-7 text-slate-300">
        {s.available
          ? hasPath(s.id)
            ? `Study ${pathFor(s.id).length} practical modules with saved practice, checkpoints and reviewable projects.`
            : "Study the available Python modules and drills for free. More modules will follow."
          : "You can choose this interest now and read its introduction. The complete course is not available yet."}
      </p>
      {current && !selected && (
        <p className="mt-3 text-sm leading-6 text-slate-300">
          This replaces {current.name} as your primary path. Your saved work
          stays in your account. Other introductions remain open.
        </p>
      )}
      {loading ? (
        <p className="mt-4" role="status">
          Loading your path…
        </p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button onClick={() => void reload()}>Retry</Button>
        </div>
      ) : data?.signedIn ? (
        <Button
          className="mt-5 w-full"
          disabled={busy || selected}
          onClick={choose}
        >
          {busy
            ? "Saving…"
            : selected
              ? "Current primary path"
              : current
                ? "Switch my primary path"
                : "Make this my primary path"}
        </Button>
      ) : (
        <Button asChild className="mt-5">
          <a
            href={
              "/signin-with-chatgpt?return_to=" +
              encodeURIComponent("/explore/" + skill)
            }
          >
            Sign in to save your path
          </a>
        </Button>
      )}
      {selected && (
        <a className="mt-4 block text-cyan-300 underline" href="/dashboard">
          Open my dashboard
        </a>
      )}
      {message && (
        <p role="alert" className="mt-4 text-orange-200">
          {message}
        </p>
      )}
    </section>
  );
}
