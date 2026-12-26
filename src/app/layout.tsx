import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";

const siteUrl =
  process.env.RENDER_EXTERNAL_URL?.trim() ||
  (process.env.NEXTAUTH_URL?.trim() &&
  !process.env.NEXTAUTH_URL.includes("localhost")
    ? process.env.NEXTAUTH_URL.trim()
    : "https://koralife-nextgen-insurance.onrender.com");

export const viewport: Viewport = {
  themeColor: "#0D9488",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "KoraLife — Simple Protection for the Next Generation",
  description:
    "Protect your monthly paycheck, student loans, and parents while you live—with plain-English rules, an 8-language voice guide, and Google Vault.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KoraLife",
  },
  openGraph: {
    title: "KoraLife — Life Protection Built for Your 20s and 30s",
    description:
      "Protect your monthly paycheck, student loans, and parents while you live—no confusing fine print.",
    url: "/",
    siteName: "KoraLife",
    type: "website",
    images: [
      {
        url: "/og-banner.jpg",
        width: 1200,
        height: 630,
        alt: "KoraLife — Life Protection Built for Your 20s and 30s",
      },
      {
        url: "/og-logo.png",
        width: 512,
        height: 512,
        alt: "KoraLife Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KoraLife — Life Protection Built for Your 20s and 30s",
    description:
      "Protect your monthly paycheck, student loans, and parents while you live—no confusing fine print.",
    images: ["/og-banner.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
