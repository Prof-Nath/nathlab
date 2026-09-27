"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import drills from "@/public/drills/module1.json";
export function LegacyProgress({
  onImport,
}: {
  onImport: (body: Record<string, unknown>) => Promise<unknown>;
}) {
  const [items, setItems] = useState<
      { index: number; completed: boolean; code: string }[]
    >([]),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const done = JSON.parse(localStorage.getItem("nathlab-module1") || "[]");
      const rows = [];
      for (let i = 0; i < 6; i++) {
        const raw = JSON.parse(
          localStorage.getItem("nathlab-drill-" + drills[i].id) || "null",
        );
        const completed = Array.isArray(done) && done.includes(i);
        if (completed || typeof raw?.code === "string")
          rows.push({
            index: i,
            completed,
            code: typeof raw?.code === "string" ? raw.code.slice(0, 16000) : "",
          });
        if (!completed) break;
      }
      setItems(rows);
    } catch {}
  }, []);
  if (!items.length && !message) return null;
  async function migrate() {
    setBusy(true);
    try {
      for (const item of items)
        await onImport({ action: "import", ...item, confirmMine: true });
      setItems([]);
      setMessage(
        "Earlier practice imported. Existing account records were kept. Revisit the drills to practise again.",
      );
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Import did not finish. You can retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel mb-6">
      <summary className="cursor-pointer text-cyan-200">
        Earlier work found on this device
      </summary>
      <p className="mt-3 leading-7 text-slate-300">
        You can copy your earlier browser-only checkpoints and drafts to this
        account. These remain labelled as imported practice, not verified
        assessments. Existing account records take priority. The original
        browser records are kept.
      </p>
      {items.length > 0 && (
        <>
          <label className="mt-4 flex items-center gap-3">
            <Checkbox
              checked={confirm}
              onCheckedChange={(v) => setConfirm(v === true)}
            />
            This earlier work belongs to me.
          </label>
          <Button
            className="mt-4"
            disabled={!confirm || busy}
            onClick={migrate}
          >
            {busy ? "Importing…" : "Import earlier practice"}
          </Button>
        </>
      )}
      <p role="status" className="mt-3">
        {message}
      </p>
      {items.length === 0 && (
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => window.location.reload()}
        >
          Reload to view imported drafts
        </Button>
      )}
    </details>
  );
}
