/** Produce valid Python sample input, including nested booleans and None. */
export function pythonLiteral(value: unknown): string {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (Array.isArray(value))
    return "[" + value.map(pythonLiteral).join(", ") + "]";
  if (typeof value === "object" && value)
    return (
      "{" +
      Object.entries(value)
        .map(([key, item]) => JSON.stringify(key) + ": " + pythonLiteral(item))
        .join(", ") +
      "}"
    );
  throw new Error("Unsupported Python sample value");
}
