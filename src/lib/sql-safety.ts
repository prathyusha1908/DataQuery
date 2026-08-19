/**
 * Client-side SQL guardrails.
 *
 * This mirrors (but never replaces) the authoritative validation performed by
 * the FastAPI backend. The backend runs every statement through a read-only
 * role with a statement timeout and row limit; this module exists so the UI can
 * refuse obviously destructive statements before a round trip.
 */
const FORBIDDEN = [
  "insert",
  "update",
  "delete",
  "drop",
  "truncate",
  "alter",
  "create",
  "grant",
  "revoke",
  "merge",
  "copy",
  "call",
  "vacuum",
];

export interface SqlValidation {
  safe: boolean;
  reason?: string;
  warnings: string[];
}

export function validateSql(sql: string): SqlValidation {
  const warnings: string[] = [];
  const stripped = sql
    .replace(/--[^\n]*/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .trim();
  const lower = stripped.toLowerCase();

  if (!lower) return { safe: false, reason: "The statement is empty.", warnings };

  if (!lower.startsWith("select") && !lower.startsWith("with")) {
    return {
      safe: false,
      reason: "Only read-only SELECT / WITH statements can be executed.",
      warnings,
    };
  }

  const hit = FORBIDDEN.find((keyword) => new RegExp(`\\b${keyword}\\b`, "i").test(stripped));
  if (hit) {
    return {
      safe: false,
      reason: `Blocked: the statement contains the write keyword "${hit.toUpperCase()}".`,
      warnings,
    };
  }

  if (stripped.split(";").filter((part) => part.trim().length > 0).length > 1) {
    return { safe: false, reason: "Multiple statements are not allowed in one request.", warnings };
  }

  if (!/\blimit\b/i.test(stripped) && !/\bgroup\s+by\b/i.test(stripped)) {
    warnings.push("No LIMIT clause — the backend will cap the result at 1,000 rows.");
  }
  if (/select\s+\*/i.test(stripped)) {
    warnings.push("SELECT * can be slow on wide tables; prefer explicit columns.");
  }

  return { safe: true, warnings };
}
