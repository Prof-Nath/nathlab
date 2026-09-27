import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "./theme-init";
import { SiteProvider } from "./site-shell";
import { brand } from "@/lib/site-config";

export const metadata: Metadata = {
  title: brand.name + " | " + brand.tagline,
  description:
    "Practical technology learning through guided lessons, assignments and projects.",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
