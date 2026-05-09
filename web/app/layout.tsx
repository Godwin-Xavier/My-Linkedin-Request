import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "LinkedIn Outreach — Control Center",
  description: "Daily recruiter outreach automation, monitored from one place.",
  icons: { icon: "/icon.svg" }
};

export const viewport: Viewport = {
  themeColor: "#080a0e",
  colorScheme: "dark"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="page-bg min-h-screen antialiased">{children}</body>
    </html>
  );
}
