import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Void Glass",
  description: "Interactive 3D glass particle art experiment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
