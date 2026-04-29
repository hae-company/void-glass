"use client";

import { useEffect, useCallback } from "react";
import { useInteraction } from "@/components/providers/InteractionProvider";

export function useScrollProgress() {
  const { setScrollProgress, activeModes } = useInteraction();

  const handleScroll = useCallback(() => {
    if (!activeModes.has("scroll")) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
  }, [activeModes, setScrollProgress]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);
}
