import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import shutter from "@/assets/shutter.png";
import "./globals.css";

const dmSans = localFont({
  src: "../assets/fonts/dm-sans.woff2",
  variable: "--font-dm-sans",
  weight: "300 500",
  adjustFontFallback: false,
});

const instrumentSerif = localFont({
  src: "../assets/fonts/instrument-serif-italic.woff2",
  variable: "--font-instrument-serif",
  weight: "400",
  style: "italic",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "ORBIT — Creative Studio",
  icons: { icon: shutter.src },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${instrumentSerif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
