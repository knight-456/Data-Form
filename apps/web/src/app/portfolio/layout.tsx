import type { Metadata } from "next";
import { newsreader } from "./fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jashwantrana.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jashwant Rana — Senior Software Engineer",
    template: "%s · Jashwant Rana",
  },
  description:
    "Personal site of Jashwant Rana, Senior Software Engineer building dependable React, Next.js, and React Native apps, open-source npm packages, and writing on Medium from Dehradun, India.",
  keywords: [
    "Jashwant Rana",
    "Senior Software Engineer",
    "React Native Developer",
    "Next.js",
    "TypeScript",
    "Frontend Engineer",
    "Dehradun",
    "Open Source",
  ],
  authors: [{ name: "Jashwant Rana", url: "https://github.com/knight-456" }],
  creator: "Jashwant Rana",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Jashwant Rana — Senior Software Engineer",
    description:
      "Building dependable mobile & web apps with React, Next.js, TypeScript, and React Native. 3 Play Store apps, open-source npm packages, and Medium writing.",
    siteName: "Jashwant Rana",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jashwant Rana — Senior Software Engineer",
    description:
      "Building dependable mobile & web apps with React, Next.js, TypeScript, and React Native.",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: ["/icon.png"],
    apple: ["/icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${newsreader.variable} portfolio-theme min-h-screen antialiased`}>
      {children}
    </div>
  );
}
