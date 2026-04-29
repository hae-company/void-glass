"use client";

import Image from "next/image";

export default function Footer() {
  return (
    <a
      href="https://blog.hae02y.me"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 opacity-40 hover:opacity-80 transition-opacity"
    >
      <Image
        src="/logo-dark.svg"
        alt="hae02y"
        width={36}
        height={25}
      />
      <span className="text-xs text-white/60 tracking-widest">hae02y</span>
    </a>
  );
}
