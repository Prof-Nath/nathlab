"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { PageFrame, useAccount } from "@/app/site-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
export default function Newsletter() {
  const { account, loading, error, refresh } = useAccount(),
    [consent, setConsent] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function change(active: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active, consent }),
      });
      const v = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(v.error);
      await refresh();
      setMessage(
        active
          ? "You are subscribed. Email delivery is not connected yet; your preference is saved."
          : "You have unsubscribed. We will not send newsletter updates.",
      );
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not save. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageFrame>
      <section className="panel mx-auto max-w-2xl">
        <Mail className="text-cyan-300" size={32} />
        <p className="eyebrow mt-6">STAY IN THE LOOP</p>
        <h1 className="mt-3 text-4xl font-bold">
          More useful things to learn.
        </h1>
        <p className="mt-5 leading-8 text-slate-300">
          Get updates about new lessons, practical drills and platform
          improvements. Joining is optional, and you can unsubscribe here at any
          time.
        </p>
        <p className="mt-4 rounded-xl border border-amber-300/20 p-4 text-sm leading-6 text-amber-100">
          Subscriptions are open. Email delivery is not connected yet, so no
          newsletters are being sent.
        </p>
        {loading ? (
          <p className="mt-6">Loading your preferences…</p>
        ) : error ? (
          <div className="mt-5">
            <p>{error}</p>
            <Button onClick={() => void refresh()}>Retry</Button>
          </div>
        ) : !account?.signedIn ? (
          <Button asChild className="mt-6">
            <a
              href="/signin-with-chatgpt?return_to=%2Fnewsletter"
              target="_top"
            >
              Sign in to subscribe
            </a>
          </Button>
        ) : (
          <div className="mt-6">
            <p>
              Updates will go to <b className="break-all">{account.email}</b>.
            </p>
            {account.subscribed ? (
              <div className="mt-5">
                <p className="text-emerald-300">
                  Your newsletter subscription is active.
                </p>
                <Button
                  className="mt-4"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void change(false)}
                >
                  Unsubscribe
                </Button>
              </div>
            ) : (
              <>
                <div className="my-5 flex gap-3">
                  <Checkbox
                    id="newsletter-consent"
                    checked={consent}
                    onCheckedChange={(v) => setConsent(v === true)}
                    className="mt-1"
                  />
                  <label
                    htmlFor="newsletter-consent"
                    className="text-sm leading-6"
                  >
                    I want email updates about lessons and the platform. My
                    email will be visible to the site owner for this purpose.
                  </label>
                </div>
                <Button
                  disabled={!consent || busy}
                  onClick={() => void change(true)}
                >
                  {busy ? "Saving…" : "Subscribe to updates"}
                </Button>
              </>
            )}
          </div>
        )}
        <p role="status" className="mt-5 text-cyan-100">
          {message}
        </p>
        <a
          href="/privacy"
          className="mt-6 inline-block text-sm text-cyan-300 underline"
        >
          Read about your data
        </a>
      </section>
    </PageFrame>
  );
}
