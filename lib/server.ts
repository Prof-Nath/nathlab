import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { brand } from "@/lib/site-config";
export const OWNER_EMAIL = "ajibolaseyi.62@gmail.com";
export function database() {
  if (!env.DB) throw new Error("Database unavailable");
  return env.DB;
}
export async function identity() {
  return getChatGPTUser();
}
export function owner(user: { email: string; userId?: string } | null) {
  return (
    !!user &&
    (user.email.toLowerCase() === OWNER_EMAIL ||
      (process.env.NODE_ENV === "development" &&
        user.userId === "local_seedy" &&
        user.email === "seedy@sites.test"))
  );
}
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && origin === new URL(request.url).origin;
}
export function unavailable(error: unknown) {
  console.error(
    brand.name + " data request failed",
    // Raw error messages can contain learner code, SQL values or provider secrets.
    error instanceof TypeError ? "TypeError" : error instanceof SyntaxError ? "SyntaxError" : "Error",
  );
  return json(
    { error: "This information is temporarily unavailable. Please try again." },
    503,
  );
}
