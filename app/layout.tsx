import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "./theme-init";
import { SiteProvider } from "./site-shell";
import { brand } from "@/lib/site-config";
import { staging } from '@/lib/staging';

export const metadata: Metadata = {
  title: brand.name + " | " + brand.tagline,
  description:
    "Explore technology, focus on a skill, practise with feedback and build work you can explain. A product of THE BLUES.",
  icons: {
    icon: brand.favicon,
    shortcut: brand.favicon,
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
        {staging && <aside className="border-b border-amber-700 bg-amber-100 px-4 py-3 text-center text-sm leading-6 text-amber-950" aria-label="Private staging notice">Private curriculum staging · Separate test progress · Payments and live AI are inactive. <a className="font-semibold underline" href="/acceptance">Open owner testing guide</a></aside>}
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
