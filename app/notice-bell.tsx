"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "./site-shell";
import { clientAPI } from "@/lib/client-api";
import type { Notice } from "@/lib/feedback";
export function NoticeBell() {
  const { account } = useAccount(),
    [unread, setUnread] = useState(0),
    [popup, setPopup] = useState(false),
    [latest, setLatest] = useState("");
  useEffect(() => {
    if (!account?.signedIn) {
      setUnread(0);
      setPopup(false);
      return;
    }
    let active = true;
    const refresh = async () => {
      try {
        const v = await clientAPI<{ unread: number; items: Notice[] }>(
          "/api/v1/notifications",
        );
        if (!active) return;
        setUnread(v.unread);
        const key = v.items.find((n) => !n.read_at)?.id || "";
        setLatest(key);
        try {
          setPopup(
            !!key &&
              localStorage.getItem("learning-update-popups") !== "off" &&
              sessionStorage.getItem("learning-notice-seen") !== key,
          );
        } catch {
          setPopup(false);
        }
      } catch {
        /* The full Updates page provides retry feedback. */
      }
    };
    const visible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    void refresh();
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("notices-changed", visible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("notices-changed", visible);
    };
  }, [account?.signedIn]);
  function dismiss() {
    setPopup(false);
    try {
      sessionStorage.setItem("learning-notice-seen", latest);
    } catch {}
  }
  if (!account?.signedIn) return null;
  return (
    <>
      <a
        href="/updates"
        className="relative rounded-full p-2 hover:bg-foreground/5"
        aria-label={unread ? `Updates: ${unread} unread` : "Updates"}
      >
        <Bell size={21} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </a>
      {popup && createPortal(
        <aside
          aria-label="New updates"
          className="panel fixed bottom-4 right-4 z-50 w-[min(340px,calc(100vw-2rem))] shadow-xl"
        >
          <div className="flex items-center justify-between gap-4">
            <b>
              You have {unread} unread update{unread === 1 ? "" : "s"}.
            </b>
            <Button
              size="icon"
              variant="ghost"
              onClick={dismiss}
              aria-label="Dismiss update notice"
            >
              <X size={18} />
            </Button>
          </div>
          <p className="my-2 text-sm text-muted-foreground">
            Catch up on platform news and feedback replies when you’re ready.
          </p>
          <a
            href="/updates"
            onClick={dismiss}
            className="text-primary underline"
          >
            View updates
          </a>
        </aside>, document.body
      )}
    </>
  );
}
