"use client";
import { useEffect, useState } from "react";
import { TerminalSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAccount } from "@/app/site-shell";
export function ProfileForm({ welcome = false }: { welcome?: boolean }) {
  const { account, loading, error, refresh } = useAccount();
  const [name, setName] = useState(""),
    [linkedin, setLinkedin] = useState(""),
    [consent, setConsent] = useState(false),
    [saving, setSaving] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (account?.profile) {
      setName(account.profile.name);
      setLinkedin(account.profile.linkedin);
      setConsent(account.profile.analytics_consent === 1);
    }
  }, [account]);
  if (loading)
    return welcome ? null : <p role="status">Loading your profile…</p>;
  if (error)
    return (
      <div className="panel">
        <p>{error}</p>
        <Button onClick={() => void refresh()} className="mt-3">
          Retry
        </Button>
      </div>
    );
  if (!account?.signedIn)
    return (
      <div className="panel">
        <h2 className="text-xl font-semibold">Make this your learning space</h2>
        <p className="mt-3 text-slate-300">
          Sign in to save a learner name and manage your newsletter preferences.
        </p>
        <Button asChild className="mt-4">
          <a href="/signin-with-chatgpt?return_to=%2Fprofile" target="_top">
            Sign in with ChatGPT
          </a>
        </Button>
      </div>
    );
  if (welcome && account.profile) return null;
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const r = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, linkedin, analyticsConsent: consent }),
      });
      const v = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(v.error);
      await refresh();
      setMessage(
        "Profile saved. Your name will appear in your learning space.",
      );
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not save. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <section
      className={"panel profile-panel " + (welcome ? "welcome-panel mb-8" : "")}
    >
      <div className="welcome-symbol">
        <TerminalSquare size={30} />
      </div>
      <p className="eyebrow mt-5">
        {welcome ? "YOUR FIRST STEP" : "YOUR LEARNING IDENTITY"}
      </p>
      <h1 className="mt-3 text-3xl font-bold">
        {welcome
          ? "Welcome, Dev. What should we call you?"
          : "Make yourself at home."}
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-slate-300">
        Choose the name you want to see while you learn. A first name or
        nickname is enough. You can change it whenever you like.
      </p>
      <form onSubmit={submit} className="mt-6 max-w-xl space-y-5">
        <div>
          <label htmlFor="learner-name" className="mb-2 block">
            Your learner name
          </label>
          <Input
            id="learner-name"
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Prof Nath"
            autoComplete="nickname"
            className="h-12 text-base"
          />
        </div>
        <div>
          <label htmlFor="linkedin-profile" className="mb-2 block">
            LinkedIn profile link{" "}
            <span className="text-sm text-slate-400">(optional)</span>
          </label>
          <Input
            id="linkedin-profile"
            type="url"
            maxLength={512}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby="linkedin-help"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="https://www.linkedin.com/in/your-name"
            className="h-12 text-base"
          />
          <p id="linkedin-help" className="mt-2 text-sm text-slate-400">
            Saved privately with your profile. This does not connect to LinkedIn
            or grant access to your account. OAuth connection and automatic posting are disabled. Clear the field and save to remove your link.
          </p>
          {linkedin && <Button type="button" variant="outline" className="mt-3" onClick={() => { setLinkedin(''); setMessage('Link cleared in this form. Save profile to remove it from your account.'); }}>Remove LinkedIn link</Button>}
        </div>
        <p className="text-sm"><a href="/portfolio#career-profile" className="text-primary underline">Prepare an accepted project for LinkedIn</a></p>
        <div className="rounded-xl border border-foreground/10 p-4">
          <div className="flex gap-3">
            <Checkbox
              id="activity-consent"
              checked={consent}
              onCheckedChange={(v) => setConsent(v === true)}
              className="mt-1"
            />
            <label htmlFor="activity-consent" className="text-sm leading-6">
              Share my page visits and internal link clicks with the site owner,
              including my learner name and account email, to help improve the
              courses.
            </label>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Optional. Turning this off stops collection and removes your
            identity from previously recorded activity.{" "}
            <a className="text-cyan-300 underline" href="/privacy">
              How your data is used
            </a>
            .
          </p>
        </div>
        <p className="text-sm text-slate-400">
          Account email: {account.email}. This comes from your sign-in account.
        </p>
        <Button
          type="submit"
          disabled={saving}
          className="h-12 bg-cyan-300 text-primary-foreground hover:bg-cyan-200"
        >
          {saving ? "Saving…" : welcome ? "Save my name" : "Save profile"}
          <ArrowRight size={17} />
        </Button>
        <p role="status" className="text-sm text-cyan-100">
          {message}
        </p>
      </form>
    </section>
  );
}
