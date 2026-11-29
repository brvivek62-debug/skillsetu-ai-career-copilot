"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Loading / error state for one AI call, plus an optional auto-run once when `autoWhen` becomes true. */
export function useAICall(fn: () => Promise<void>, autoWhen: boolean) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fnRef.current();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  }, []);

  const started = useRef(false);
  useEffect(() => {
    if (!autoWhen) {
      started.current = false;
      return;
    }
    if (started.current) return;
    started.current = true;
    void run();
  }, [autoWhen, run]);

  return { loading, error, run };
}
