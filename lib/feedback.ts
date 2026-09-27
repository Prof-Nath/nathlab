export type Ticket = {
  id: string;
  user_id?: string;
  email?: string;
  name: string;
  kind: string;
  subject: string;
  context: string;
  status: string;
  created_at: string;
  updated_at: string;
};
export type FeedbackMessage = {
  id: string;
  ticket_id: string;
  author_role: string;
  body: string;
  created_at: string;
};
export type Notice = {
  id: string;
  title: string;
  body: string;
  href: string;
  created_at: string;
  read_at: string | null;
};
export function safeContext(value: unknown) {
  if (typeof value !== "string") return "";
  try {
    const u = new URL(value, "https://local.invalid");
    if (
      u.origin !== "https://local.invalid" ||
      !/^\/[a-z0-9/-]*$/i.test(u.pathname)
    )
      return "";
    const lesson = u.searchParams.get("lessonId");
    return (
      u.pathname +
      (lesson && /^[a-z0-9-]{1,100}$/.test(lesson) ? "?lessonId=" + lesson : "")
    );
  } catch {
    return "";
  }
}
export const uuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
export function textValue(value: unknown, max: number) {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= max
    ? value.trim()
    : null;
}
