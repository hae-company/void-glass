"use client";

import { useState, useRef, useCallback } from "react";
import { useInteraction } from "../providers/InteractionProvider";
import { useAudioAnalyzer, type AudioSourceType } from "@/hooks/useAudioAnalyzer";

export default function AudioControls() {
  const { activeModes, audioData } = useInteraction();
  const { start, stop } = useAudioAnalyzer(audioData);
  const [activeSource, setActiveSource] = useState<AudioSourceType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVisible = activeModes.has("audio");

  const handleSource = useCallback(
    async (type: AudioSourceType, file?: File) => {
      if (activeSource === type) {
        stop();
        setActiveSource(null);
        return;
      }
      await start(type, file);
      setActiveSource(type);
    },
    [activeSource, start, stop]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleSource("file", file);
    },
    [handleSource]
  );

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-2">
      <button
        onClick={() => handleSource("builtin")}
        className={`px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md border transition-all duration-300
          ${activeSource === "builtin"
            ? "bg-purple-500/30 border-purple-400/50 text-purple-200"
            : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
          }`}
      >
        Ambient
      </button>
      <button
        onClick={() => handleSource("mic")}
        className={`px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md border transition-all duration-300
          ${activeSource === "mic"
            ? "bg-teal-500/30 border-teal-400/50 text-teal-200"
            : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
          }`}
      >
        Mic
      </button>
      <button
        onClick={() => fileInputRef.current?.click()}
        className={`px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md border transition-all duration-300
          ${activeSource === "file"
            ? "bg-pink-500/30 border-pink-400/50 text-pink-200"
            : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
          }`}
      >
        File
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
