/**
 * Budget validation shared by the job posting, direct request and edit flows.
 * The backend requires `budget` to be a positive number when a job is created
 * and refuses to clear it on edit, so the forms check the same rule up front.
 */
export function getBudgetError(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Budget is required.";
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return "Enter a valid amount.";
  if (n <= 0) return "Budget must be greater than 0.";
  return null;
}

/** True when a backend error message is about the budget field. */
export function isBudgetApiError(message: string | undefined | null): boolean {
  return !!message && /budget/i.test(message);
}
