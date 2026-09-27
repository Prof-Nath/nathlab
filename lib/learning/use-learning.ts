"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LearningData } from "./types";
import { serialUpdate } from "./serial-updates";
export function useLearning() {
  const [data, setData] = useState<LearningData | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const loaded = useRef(false),
    queue = useRef<Promise<unknown>>(Promise.resolve());
  const reload = useCallback(async () => {
    if (!loaded.current) setLoading(true);
    try {
      await serialUpdate(queue, async () => {
        const r = await fetch("/api/v1/learning", {
          cache: "no-store",
          signal: AbortSignal.timeout(20000),
        });
        const v = (await r.json()) as LearningData & { error?: string };
        if (!r.ok) throw new Error(v.error);
        setData(v);
        loaded.current = true;
        setError("");
      });
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load learning progress.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  useEffect(() => {
    const visible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) void reload();
    };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pageshow", restored);
    return () => {
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", restored);
    };
  }, [reload]);
  const mutate = useCallback((body: Record<string, unknown>) => {
    return serialUpdate(queue, async () => {
      const r = await fetch("/api/v1/learning", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const v = (await r.json()) as LearningData & { error?: string };
      if (!r.ok) throw new Error(v.error || "Could not save. Please retry.");
      setData(v);
      return v as LearningData;
    });
  }, []);
  return { data, error, loading, reload, mutate };
}
