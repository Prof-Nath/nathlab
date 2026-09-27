"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/app/site-shell";
import { brand } from "@/lib/site-config";

function WelcomeArt() {
  return (
    <img
      src="/images/welcome-guide.png"
      width={512}
      height={512}
      alt=""
      className="welcome-guide mx-auto w-44 object-contain sm:w-60 lg:w-80"
    />
  );
}
export function WelcomeInvite() {
  const { account, loading } = useAccount();
  if (loading || !account?.signedIn || account.profile) return null;
  return (
    <section className="welcome-panel mb-8 grid items-center gap-4 rounded-3xl border border-cyan-300/20 p-6 sm:grid-cols-[1fr_180px] sm:p-8">
      <div>
        <p className="eyebrow">YOUR LEARNING SPACE</p>
        <h2 className="mt-3 text-3xl font-bold">Welcome, Dev.</h2>
        <p className="mt-3 max-w-lg leading-7 text-slate-300">
          You don’t need to know everything to begin. Let’s start with what we
          should call you.
        </p>
        <Button asChild className="mt-5">
          <a href="/welcome">
            Set up my learning space
            <ArrowRight />
          </a>
        </Button>
      </div>
      <div className="hidden sm:block">
        <WelcomeArt />
      </div>
    </section>
  );
}
export function WelcomeFlow() {
  const { account, loading, error, refresh } = useAccount();
  const [name, setName] = useState(""),
    [savedName, setSavedName] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (account?.profile?.name) setName(account.profile.name);
  }, [account?.profile?.name]);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const v = (await r.json()) as { name?: string; error?: string };
      if (!r.ok || !v.name)
        throw new Error(v.error || "Your name could not be saved.");
      setSavedName(v.name);
      await refresh();
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Your name could not be saved. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-5xl">
      <a href="/" className="text-sm text-cyan-300">
        ← Back to dashboard
      </a>
      <section className="welcome-panel mt-6 overflow-hidden rounded-[32px] border border-cyan-300/20 p-6 sm:p-10">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_340px]">
          <div>
            <p className="eyebrow">WELCOME TO {brand.name.toUpperCase()}</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              {savedName ? `You’re in, ${savedName}.` : "Welcome, Dev."}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              {savedName
                ? "Explore freely. Choose one skill to focus on. Then build your confidence, one practical lesson at a time."
                : "Every builder starts somewhere. This is your space to learn, try, make mistakes and grow."}
            </p>
          </div>
          <WelcomeArt />
        </div>
        <div className="mt-7 border-t border-foreground/10 pt-7">
          {loading ? (
            <p role="status">Loading your account…</p>
          ) : error ? (
            <div role="alert">
              <p>{error}</p>
              <Button className="mt-3" onClick={() => void refresh()}>
                Retry
              </Button>
            </div>
          ) : !account?.signedIn ? (
            <>
              <p className="text-slate-300">
                Sign in to save your name and learning progress.
              </p>
              <Button asChild className="mt-4">
                <a
                  href="/signin-with-chatgpt?return_to=%2Fwelcome"
                  target="_top"
                >
                  Sign in to get started
                  <ArrowRight />
                </a>
              </Button>
              <a
                href="/explore"
                className="ml-5 inline-block py-3 text-cyan-300 underline"
              >
                Explore first
              </a>
            </>
          ) : savedName ? (
            <div aria-live="polite">
              <p className="flex items-center gap-2 text-emerald-200">
                <Check size={18} />
                Your name is saved. You can change it anytime in your profile.
              </p>
              <h2 className="mt-5 text-2xl font-semibold">
                What do you want to master first?
              </h2>
              <p className="mt-3 max-w-xl leading-7 text-slate-300">
                See what each skill means before choosing. Python starts with a
                guided first-code lesson; other paths begin with free
                introductions.
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Button asChild>
                  <a href="/explore">
                    Explore skills
                    <ArrowRight />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href="/my-learning">Return to my learning</a>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={save} className="max-w-lg">
              <label htmlFor="welcome-name" className="text-xl font-semibold">
                What should we call you?
              </label>
              <p
                id="name-help"
                className="mt-2 text-sm leading-6 text-slate-400"
              >
                A first name or nickname is fine. You can keep “Dev” if you
                prefer.
              </p>
              <input
                id="welcome-name"
                name="name"
                autoComplete="nickname"
                aria-describedby="name-help"
                required
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dev or Nath"
                className="mt-4 w-full rounded-xl border border-foreground/20 bg-background p-4 text-base focus-visible:outline-2 focus-visible:outline-cyan-300"
              />
              <Button
                type="submit"
                className="mt-4"
                disabled={busy || !name.trim()}
              >
                {busy ? "Saving…" : "Save and continue"}
                <ArrowRight />
              </Button>
              <p className="mt-4 text-sm text-slate-400">
                LinkedIn and other preferences can wait. This step only saves
                your name.
              </p>
              {message && (
                <p role="alert" className="mt-4 text-orange-200">
                  {message}
                </p>
              )}
            </form>
          )}
        </div>
      </section>
      <p className="mt-6 text-center text-sm leading-6 text-slate-400">
        Learn → Try → Challenge → Build → Prove → Share
      </p>
    </div>
  );
}
