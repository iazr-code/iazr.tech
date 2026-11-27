/**
 * State shared by the diagnosis Server Action and its form. Lives outside the
 * "use server" file because that file may only export async functions.
 */
export type DiagnosisState = {
  status: "idle" | "success" | "error";
  /** success: "sent" (emailed to IA-ZR) or "not_sent" (no email provider configured). */
  message: string | null;
  fieldErrors: Record<string, string[] | undefined> | null;
  /**
   * On error, what the visitor submitted. React 19 resets a form after its
   * action; the form uses these as default values so the reset restores them.
   */
  values: Record<string, string> | null;
};

export const initialDiagnosisState: DiagnosisState = { status: "idle", message: null, fieldErrors: null, values: null };

const ECHO_FIELDS: Array<[string, number]> = [
  ["firstName", 60],
  ["lastName", 60],
  ["email", 160],
  ["phone", 24],
  ["company", 120],
  ["country", 60],
  ["clientType", 20],
  ["service", 120],
  ["budget", 20],
  ["timeline", 20],
  ["description", 2000],
  ["channel", 20],
  ["consent", 2],
];

/** The submitted fields, as strings and length-capped, to refill the form after an error. */
export function echoDiagnosis(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, max] of ECHO_FIELDS) {
    const v = form.get(name);
    if (typeof v === "string" && v) out[name] = v.slice(0, max);
  }
  return out;
}
