"use client";

import * as React from "react";
import { DEFAULT_PREFERENCE, readPreference, writePreference, type VoicePreference } from "./preference";

/** The voice preference of this browser. Starts at the defaults and reads the stored choice after mounting. */
export function useVoicePreference(): [VoicePreference, (change: Partial<VoicePreference>) => void] {
  const [preference, setPreference] = React.useState<VoicePreference>(DEFAULT_PREFERENCE);
  React.useEffect(() => setPreference(readPreference()), []);
  const update = React.useCallback((change: Partial<VoicePreference>) => {
    setPreference((current) => {
      const next = { ...current, ...change };
      writePreference(next);
      return next;
    });
  }, []);
  return [preference, update];
}
