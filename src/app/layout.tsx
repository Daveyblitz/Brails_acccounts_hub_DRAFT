import type { Metadata } from "next";
import { TopBar } from "@/components/TopBar";
import "./globals.css";

// Deliberately using system fonts rather than next/font/google. Fetching from
// fonts.googleapis.com adds a hard network dependency to every build and dev
// render, which fails on restricted networks, and points an internal tool at
// a third-party CDN for no real benefit. System stacks render instantly and
// look native on each platform.

export const metadata: Metadata = {
  title: "Test Account Hub",
  description:
    "Central repository of payment testing accounts for the Brails team.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TopBar />
        {children}
      </body>
    </html>
  );
}
