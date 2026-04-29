"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFade(true), 1500);
    const hideTimer = setTimeout(() => setVisible(false), 2500);
    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#030308] transition-opacity duration-1000 ${
        fade ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <Image
        src="/logo-dark.svg"
        alt="hae02y"
        width={120}
        height={82}
        className="mb-8 opacity-60"
      />
      <h1 className="text-3xl font-light tracking-[0.3em] text-white/80 mb-4">
        VOID GLASS
      </h1>
      <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
    </div>
  );
}
