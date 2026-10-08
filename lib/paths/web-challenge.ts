export type WebCheck =
  | { kind: "exists"; selector: string; label: string; minimum?: number }
  | { kind: "text"; selector: string; text: string; label: string }
  | { kind: "attribute"; selector: string; attribute: string; value: string; label: string }
  | { kind: "click"; selector: string; target: string; text: string; label: string }
  | { kind: "input"; selector: string; value: string; target: string; count: number; label: string }
  | { kind: "noOverflow"; label: string };
export type WebChallenge = { title: string; instructions: string; checks: WebCheck[] };
export type WebParts = { html: string; css: string; javascript: string };
export function splitWebSource(source: string): WebParts {
  const css: string[] = [], javascript: string[] = [];
  const html = source.replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_, text) => { css.push(text); return ""; })
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (tag, attrs, text) => {
      if (/\bsrc\s*=|\btype\s*=\s*["']?module/i.test(attrs)) return tag;
      javascript.push(text); return "";
    });
  return { html: html.trim(), css: css.join("\n").trim(), javascript: javascript.join("\n").trim() };
}
export function joinWebSource(parts: WebParts) {
  return `${parts.html}\n<style>\n${parts.css}\n</style>\n<script>\n${parts.javascript}\n</script>`;
}
// Public checks describe observable requirements, never privileged checkpoint answers.
export function obviousBlockingLoop(source: string) {
  return /while\s*\(\s*(?:true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/.test(source);
}
