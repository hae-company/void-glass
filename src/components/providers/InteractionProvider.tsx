"use client";

import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react";
import type { VideoTexture } from "three";

export type InteractionMode = "auto" | "mouse" | "scroll" | "audio" | "webcam";

interface InteractionState {
  activeModes: Set<InteractionMode>;
  toggleMode: (mode: InteractionMode) => void;
  mousePosition: { x: number; y: number; z: number };
  setMousePosition: (pos: { x: number; y: number; z: number }) => void;
  scrollProgress: number;
  setScrollProgress: (p: number) => void;
  audioData: React.RefObject<Uint8Array>;
  webcamTexture: VideoTexture | null;
  setWebcamTexture: (tex: VideoTexture | null) => void;
}

const InteractionContext = createContext<InteractionState | null>(null);

export function InteractionProvider({ children }: { children: ReactNode }) {
  const [activeModes, setActiveModes] = useState<Set<InteractionMode>>(
    () => new Set(["auto", "mouse"])
  );
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0, z: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const audioData = useRef<Uint8Array>(new Uint8Array(128));
  const [webcamTexture, setWebcamTexture] = useState<VideoTexture | null>(null);

  const toggleMode = useCallback((mode: InteractionMode) => {
    if (mode === "auto") return;
    setActiveModes((prev) => {
      const next = new Set(prev);
      if (next.has(mode)) next.delete(mode);
      else next.add(mode);
      return next;
    });
  }, []);

  return (
    <InteractionContext.Provider
      value={{
        activeModes,
        toggleMode,
        mousePosition,
        setMousePosition,
        scrollProgress,
        setScrollProgress,
        audioData,
        webcamTexture,
        setWebcamTexture,
      }}
    >
      {children}
    </InteractionContext.Provider>
  );
}

export function useInteraction() {
  const ctx = useContext(InteractionContext);
  if (!ctx) throw new Error("useInteraction must be used within InteractionProvider");
  return ctx;
}
