import { useState, useEffect } from "react";

export function usePersistedState(storageKey, fallbackValue, validate) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return fallbackValue;
      const parsed = JSON.parse(raw);
      return validate ? validate(parsed) : parsed;
    } catch {
      return fallbackValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}
  }, [storageKey, state]);
  return [state, setState];
}
