import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CHAPON AI — Command Center",
  description: "Autonomous operating system of CHAPON Institute for Human Longevity.",
  applicationName: "CHAPON AI",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "CHAPON AI", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#121410",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
