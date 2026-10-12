import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "./theme-init";
import { SiteProvider } from "./site-shell";
import { brand } from "@/lib/site-config";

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
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
