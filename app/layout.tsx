import type { Metadata } from "next";
import "./globals.css";
import {SiteProvider} from "./site-shell";

export const metadata: Metadata = {
  title: "NathLab | Learn. Build. Prove.",
  description: "Practical technology learning through guided lessons, assignments and projects.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased"><SiteProvider>{children}</SiteProvider></body>
    </html>
  );
}
