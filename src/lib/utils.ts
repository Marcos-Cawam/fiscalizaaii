import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const HIDDEN_SUPABASE_ERRORS = ["recompute_report_priority"];

export function getSupabaseErrorMessage(error: { message: string } | null): string | null {
  if (!error) return null;
  const message = error.message.toLowerCase();
  if (HIDDEN_SUPABASE_ERRORS.some((term) => message.includes(term))) return null;
  return error.message;
}
