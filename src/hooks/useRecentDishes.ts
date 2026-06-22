"use client";

import { useState, useEffect, useCallback } from "react";

export function useRecentDishes() {
  const [dishes, setDishes] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/recent-dishes");
        const data = await res.json();
        if (mounted && Array.isArray(data.dishes)) {
          setDishes(data.dishes);
        }
      } catch {
      } finally {
        if (mounted) setHydrated(true);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const trackDish = useCallback((imgKey: string) => {
    if (!imgKey) return;
    setDishes((prev) => [imgKey, ...prev.filter((k) => k !== imgKey)].slice(0, 5));
    fetch("/api/recent-dishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imgKey }),
    }).catch(() => {});
  }, []);

  return { dishes, trackDish, hydrated };
}
