"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { FormState } from "@/lib/form-state";

/**
 * Shows a toast for each action result and navigates on success.
 * Next.js keeps visited pages alive in <Activity>, so effects re-run with the old
 * state when the page is shown again; remembering the handled state stops a stale
 * success from toasting and redirecting a second time.
 */
export function useFormFeedback(state: FormState, successPath: string) {
  const router = useRouter();
  const handled = useRef(state);

  useEffect(() => {
    if (state === handled.current) return;
    handled.current = state;

    if (state.ok) {
      toast.success(state.message);
      router.push(successPath);
    } else if (state.message) {
      toast.error(state.message);
      document.querySelector<HTMLElement>("form [aria-invalid='true']")?.focus();
    }
  }, [state, router, successPath]);
}
