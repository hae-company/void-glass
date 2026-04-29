"use client";

import dynamic from "next/dynamic";

const VoidScene = dynamic(() => import("@/components/canvas/VoidScene"), {
  ssr: false,
});

export default function Home() {
  return (
    <div className="relative">
      <VoidScene />
      {/* Scroll spacer for scroll-driven animation */}
      <div className="relative z-10 pointer-events-none" style={{ height: "500vh" }}>
        <div className="h-screen" />
        <div className="h-screen" />
        <div className="h-screen" />
        <div className="h-screen" />
        <div className="h-screen" />
      </div>
    </div>
  );
}
