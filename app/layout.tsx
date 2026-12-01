import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClipGrid — Your video collection, in one view",
  description: "Collect YouTube, TikTok, and direct video links in one simple grid.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
