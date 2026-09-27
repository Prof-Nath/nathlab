import { skills } from "./learning/catalog";
export const activityTargets = [
  "/",
  "/explore",
  "/my-learning",
  "/practice",
  ...skills.map((s) => "/explore/" + s.id),
  "/start",
  "/start#python",
  "/start#cybersecurity",
  "/start#web",
  "/start#design",
  "/learn",
  "/profile",
  "/newsletter",
  "/privacy",
  "/learn#coding-drill",
];
export function profileInput(value: unknown) {
  const v = value as Record<string, unknown>;
  if (
    !v ||
    typeof v.name !== "string" ||
    typeof v.linkedin !== "string" ||
    typeof v.analyticsConsent !== "boolean"
  )
    throw new Error("Please complete the profile fields.");
  const name = v.name.trim(),
    linkedin = v.linkedin.trim();
  if (name.length < 1 || name.length > 50 || /[\u0000-\u001f<>]/.test(name))
    throw new Error("Choose a name between 1 and 50 characters.");
  if (linkedin) {
    let url: URL;
    try {
      url = new URL(linkedin);
    } catch {
      throw new Error("Enter a full LinkedIn profile URL.");
    }
    if (
      url.protocol !== "https:" ||
      !["linkedin.com", "www.linkedin.com"].includes(url.hostname) ||
      !/^\/in\/[^/]+\/?$/.test(url.pathname) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error(
        "Use a LinkedIn profile link such as https://www.linkedin.com/in/your-name",
      );
  }
  return { name, linkedin, analyticsConsent: v.analyticsConsent };
}
export function activityInput(value: unknown) {
  const v = value as Record<string, unknown>;
  if (
    !v ||
    !["visit", "click"].includes(String(v.kind)) ||
    !activityTargets.includes(String(v.target)) ||
    typeof v.id !== "string" ||
    typeof v.visitorId !== "string" ||
    ![v.id, v.visitorId].every((x) => /^[0-9a-f-]{36}$/i.test(x))
  )
    throw new Error("Invalid activity event.");
  return {
    id: v.id,
    visitorId: v.visitorId,
    kind: String(v.kind),
    target: String(v.target),
  };
}
export function lagosDay(date = new Date()) {
  return new Date(date.getTime() + 3600000).toISOString().slice(0, 10);
}
