import { useEffect, useRef, useState } from "react";
import { MAX_ATTEMPTS, LOCK_SECONDS, GENERIC_ERROR } from "../constants";

export function useLoginAttempts() {
  const [, setFailures] = useState(0);
  const [lockLeft, setLockLeft] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const lastFailAt = useRef(0);

  const locked = lockLeft > 0;

  function registerFailure() {
    const now = Date.now();
    if (now - lastFailAt.current < 800) return;
    lastFailAt.current = now;
    
    setFormError(GENERIC_ERROR);
    setFailures((n) => {
      const next = n + 1;
      if (next >= MAX_ATTEMPTS) {
        setLockLeft(LOCK_SECONDS);
        return 0;
      }
      return next;
    });
  }

  function clearFormError() {
    setFormError(null);
  }

  useEffect(() => {
    if (lockLeft <= 0) return;
    const t = setInterval(() => setLockLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [lockLeft]);

  return {
    locked,
    lockLeft,
    formError,
    registerFailure,
    clearFormError,
  };
}
