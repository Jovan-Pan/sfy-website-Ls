"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

type ConsentValue = "accepted" | "declined" | null;

type ConsentContextType = {
  consent: ConsentValue;
  hasConsented: boolean;
  showBanner: boolean;
  setConsent: (value: "accepted" | "declined") => void;
  hydrated: boolean;
};

const ConsentContext = createContext<ConsentContextType>({
  consent: null,
  hasConsented: false,
  showBanner: false,
  setConsent: () => {},
  hydrated: false,
});

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsentState] = useState<ConsentValue>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith("sfy_consent="));
      if (match) {
        const value = match.split("=")[1] as "accepted" | "declined";
        if (value === "accepted" || value === "declined") {
          setConsentState(value);
        }
      }
    } catch {}
    setHydrated(true);
  }, []);

  const setConsent = useCallback((value: "accepted" | "declined") => {
    setConsentState(value);
    fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent: value }),
    }).catch(() => {});
  }, []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasConsented: consent === "accepted",
        showBanner: hydrated && consent === null,
        setConsent,
        hydrated,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useCookieConsent() {
  return useContext(ConsentContext);
}
