"use client";
import { useEffect, useState } from "react";
import { PageFrame } from "@/app/site-shell";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
const themes = [
  {
    id: "light",
    name: "Light",
    description: "White cards and a bright reading space.",
    color: "#f5f7fb",
  },
  {
    id: "dark",
    name: "Midnight",
    description: "The original deep navy look.",
    color: "#07101f",
  },
  {
    id: "slate",
    name: "Slate",
    description: "A softer, lighter dark background.",
    color: "#29384b",
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "A pale blue background with calm contrast.",
    color: "#eaf3f8",
  },
  {
    id: "system",
    name: "Use device setting",
    description: "Follow your device’s light or dark preference.",
    color: "linear-gradient(90deg,#f5f7fb 50%,#07101f 50%)",
  },
];
export default function Appearance() {
  const [theme, setTheme] = useState("system"),
    [message, setMessage] = useState(""),
    [popups, setPopups] = useState(true);
  useEffect(() => {
    try {
      setTheme(localStorage.getItem("learning-theme") || "system");
      setPopups(localStorage.getItem("learning-update-popups") !== "off");
    } catch {}
  }, []);
  function choose(value: string) {
    setTheme(value);
    const effective =
      value === "system"
        ? matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : value;
    document.documentElement.dataset.theme = effective;
    document.documentElement.classList.toggle(
      "dark",
      effective === "dark" || effective === "slate",
    );
    try {
      localStorage.setItem("learning-theme", value);
      setMessage("Appearance saved for this browser.");
    } catch {
      setMessage(
        "Appearance changed for this page. Your browser could not save the preference.",
      );
    }
  }
  return (
    <PageFrame>
      <p className="eyebrow">MAKE YOURSELF COMFORTABLE</p>
      <h1 className="mt-3 text-4xl font-bold">Your learning space</h1>
      <p className="mt-4 text-muted-foreground">
        Choose a background that feels comfortable. Your lessons and progress
        stay the same.
      </p>
      <div className="my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((t) => (
          <Button
            key={t.id}
            variant="outline"
            aria-pressed={theme === t.id}
            onClick={() => choose(t.id)}
            className={
              "h-auto w-full whitespace-normal p-5 text-left block " +
              (theme === t.id ? "border-primary ring-2 ring-primary/30" : "")
            }
          >
            <div className="theme-swatch" style={{ background: t.color }} />
            <b className="text-lg">
              {t.name}
              {theme === t.id ? " · Selected" : ""}
            </b>
            <span className="mt-2 block text-base font-normal text-muted-foreground">
              {t.description}
            </span>
          </Button>
        ))}
      </div>
      <section className="panel my-6 flex items-center justify-between gap-5">
        <div>
          <label htmlFor="update-popups" className="font-semibold">
            Small update notices
          </label>
          <p className="mt-2 text-muted-foreground">
            Show a dismissible notice for unread updates. The Updates inbox
            remains available.
          </p>
        </div>
        <Switch
          id="update-popups"
          checked={popups}
          onCheckedChange={(value) => {
            setPopups(value);
            try {
              localStorage.setItem(
                "learning-update-popups",
                value ? "on" : "off",
              );
              window.dispatchEvent(new Event("notices-changed"));
              setMessage("Notification preference saved for this browser.");
            } catch {
              setMessage("Your browser could not save this preference.");
            }
          }}
        />
      </section>
      <p role="status">{message}</p>
    </PageFrame>
  );
}
