"use client";

import { useInteraction, type InteractionMode } from "../providers/InteractionProvider";

const modes: { key: InteractionMode; icon: string; label: string }[] = [
  { key: "auto", icon: "~", label: "Auto" },
  { key: "mouse", icon: "+", label: "Mouse" },
  { key: "scroll", icon: "|", label: "Scroll" },
  { key: "audio", icon: ")))}", label: "Audio" },
  { key: "webcam", icon: "o", label: "Webcam" },
];

export default function ModeSelector() {
  const { activeModes, toggleMode } = useInteraction();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {modes.map(({ key, label }) => {
        const isActive = activeModes.has(key);
        const isAuto = key === "auto";

        return (
          <button
            key={key}
            onClick={() => toggleMode(key)}
            disabled={isAuto}
            className={`
              px-4 py-2 rounded-full text-xs font-medium
              backdrop-blur-md border transition-all duration-300
              ${isAuto
                ? "bg-white/10 border-white/20 text-white/50 cursor-default"
                : isActive
                  ? "bg-white/20 border-white/40 text-white shadow-lg shadow-white/10"
                  : "bg-white/5 border-white/10 text-white/30 hover:bg-white/10 hover:text-white/60"
              }
            `}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
