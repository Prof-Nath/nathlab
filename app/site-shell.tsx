"use client";
import { SupportContacts } from '@/components/support-contacts';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";
import { Menu, TerminalSquare, UserRound, ArrowUpRight } from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { NoticeBell } from "./notice-bell";
import { brand } from "@/lib/site-config";
import { activityTargets } from "@/lib/validation";
import { LearnerAvatar, type AvatarChoice } from "@/components/learner-avatar";
export type Account = {
  signedIn: boolean;
  email?: string;
  isOwner?: boolean;
  subscribed?: boolean;
  profile?: {
    name: string;
    linkedin: string;
    avatar: AvatarChoice;
    analytics_consent: number;
  } | null;
};
const Session = createContext<{
  account: Account | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
}>({ account: null, loading: true, error: "", refresh: async () => {} });
export function useAccount() {
  return useContext(Session);
}
export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/account");
      const v = (await r.json()) as Account & { error?: string };
      if (!r.ok) throw new Error(v.error);
      setAccount(v);
      setError("");
    } catch {
      setError("Your account could not load. Please retry.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      try {
        const choice = localStorage.getItem("learning-theme") || "system";
        const theme = ["light", "dark", "slate", "ocean"].includes(choice)
          ? choice
          : media.matches
            ? "dark"
            : "light";
        document.documentElement.dataset.theme = theme;
        document.documentElement.classList.toggle(
          "dark",
          theme === "dark" || theme === "slate",
        );
      } catch {}
    };
    media.addEventListener("change", apply);
    window.addEventListener("storage", apply);
    return () => {
      media.removeEventListener("change", apply);
      window.removeEventListener("storage", apply);
    };
  }, []);
  return (
    <Session.Provider value={{ account, loading, error, refresh }}>
      <Activity />
      {children}
    </Session.Provider>
  );
}
function Activity() {
  const { account } = useAccount(),
    path = usePathname();
  useEffect(() => {
    if (account?.profile?.analytics_consent !== 1) return;
    let visitorId: string;
    try {
      visitorId =
        sessionStorage.getItem("nathlab-visit") || crypto.randomUUID();
      sessionStorage.setItem("nathlab-visit", visitorId);
    } catch {
      return;
    }
    const record = (kind: string, target: string) => {
      if (!activityTargets.includes(target)) return;
      void fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          visitorId,
          kind,
          target,
        }),
        keepalive: true,
      }).catch(() => {});
    };
    if (activityTargets.includes(path)) record("visit", path);
    const click = (event: MouseEvent) => {
      const a = (event.target as Element)?.closest?.("a");
      if (!a) return;
      try {
        const url = new URL(a.href, location.href);
        if (url.origin === location.origin) {
          const exact = url.pathname + url.hash;
          record(
            "click",
            activityTargets.includes(exact) ? exact : url.pathname,
          );
        }
      } catch {}
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [account?.profile?.analytics_consent, path]);
  return null;
}
export function Greeting() {
  const { account } = useAccount();
  return <>Hello, {account?.profile?.name || "Dev"}</>;
}
export function SiteHeader() {
  const { account } = useAccount(),
    [open, setOpen] = useState(false),
    path = usePathname();
  const primary = [
    ["Dashboard", "/dashboard"],
    ["Explore", "/explore"],
    ["My Learning", "/my-learning"],
    ["Practice & Projects", "/practice"],
  ];
  const secondary = [
    ["Appearance", "/appearance"],
    ["Feedback & help", "/feedback"],
    ["Updates & replies", "/updates"],
    ["Beginner guide", "/start"],
    ["My profile", "/profile"],
    ["My portfolio", "/portfolio"],
    ["Sharing & certificates", "/evidence"],
    ["Practical labs", "/labs"],
    ["Newsletter preferences", "/newsletter"],
    ["Privacy and data", "/privacy"],
  ];
  const active = (url: string) =>
    url === "/"
      ? path === "/"
      : url === "/my-learning"
        ? path === "/my-learning" || path === "/learn"
        : path === url || path.startsWith(url + "/");
  const link = (name: string, url: string) => (
    <a
      key={url}
      href={url}
      aria-current={active(url) ? "page" : undefined}
      onClick={() => setOpen(false)}
      className={
        "flex items-center justify-between rounded-xl px-4 py-3 text-base " +
        (active(url)
          ? "bg-cyan-300/10 font-semibold text-cyan-200"
          : "text-slate-300 hover:bg-foreground/5")
      }
    >
      {name}
      <ArrowUpRight size={15} />
    </a>
  );
  return (
    <>
    <a href="#main-content" className="skip-link">Skip to learning content</a>
    <header className="sticky top-0 z-30 border-b border-foreground/10 bg-background/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open site menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[min(360px,90vw)] overflow-y-auto bg-card"
            >
              <SheetHeader>
                <SheetTitle>{brand.name}</SheetTitle>
                <SheetDescription>Your learning space</SheetDescription>
              </SheetHeader>
              <nav aria-label="Main menu" className="px-4 pb-6">
                <p className="px-4 py-3 text-sm text-slate-400">
                  Learn and build
                </p>
                {primary.map(([name, url]) => link(name, url))}
                <p className="mt-5 px-4 py-3 text-sm text-slate-400">
                  Your account and resources
                </p>
                {secondary.map(([name, url]) => link(name, url))}
                {link("Plans & access", "/billing")}
                {account?.isOwner && (
                  <div className="mt-5 border-t border-foreground/10 pt-4">
                    <p className="px-4 pb-2 text-sm text-slate-400">
                      Owner tools
                    </p>
                    {link("Owner dashboard", "/admin")}
                    {link("Owner Preview", "/admin/preview")}
                    {link("Feedback inbox", "/admin/feedback")}
                    {link("Project reviews", "/admin/projects")}
                    {link("Plans & temporary access", "/admin/billing")}
                    {link("Nath AI controls", "/admin/tutor")}
                    {link("Teaching media", "/admin/media")}
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
          <a href="/" className="flex items-center gap-2 font-bold">
            <TerminalSquare className="text-cyan-300" />
            <span>
              {brand.shortName}
              <span className="text-cyan-300">{brand.accentName}</span>
            </span>
          </a>
        </div>
        <nav
          aria-label="Learning navigation"
          className="hidden items-center gap-1 text-sm lg:flex"
        >
          {primary.map(([name, url]) => (
            <a
              key={url}
              href={url}
              aria-current={active(url) ? "page" : undefined}
              className={
                "rounded-lg px-3 py-2 " +
                (active(url)
                  ? "bg-cyan-300/10 text-cyan-200"
                  : "text-slate-300 hover:bg-foreground/5")
              }
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <NoticeBell />
          <a
            href="/profile"
            className="flex items-center gap-2 rounded-full border border-foreground/10 bg-foreground/5 px-3 py-2"
            aria-label="Open your profile"
          >
            {account?.profile?.avatar ? <LearnerAvatar choice={account.profile.avatar} size={28} /> : <UserRound size={19} />}
            <span className="hidden max-w-28 truncate text-sm sm:inline">
              {account?.profile?.name || "My profile"}
            </span>
          </a>
        </div>
      </div>
      <nav
        aria-label="Mobile learning navigation"
        className="grid grid-cols-4 border-t border-foreground/5 px-2 lg:hidden"
      >
        {primary.map(([name, url]) => (
          <a
            key={url}
            href={url}
            aria-current={active(url) ? "page" : undefined}
            className={
              "min-w-0 px-1 py-3 text-center text-xs sm:text-sm " +
              (active(url)
                ? "border-b-2 border-cyan-300 text-cyan-200"
                : "text-slate-400")
            }
          >
            {name === "Practice & Projects" ? "Practice" : name}
          </a>
        ))}
      </nav>
    </header>
    </>
  );
}
export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-6xl px-4 pb-24 pt-8 sm:px-7 sm:py-12">
        {children}
      </main>
      <footer className="mx-auto max-w-6xl border-t border-foreground/10 px-4 py-5 text-xs text-muted-foreground sm:px-7">
        A product of {brand.parent}
        <SupportContacts />
      </footer>
    </>
  );
}
