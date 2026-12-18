import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { EVENT_CONFIG } from "@/config/event";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT_CONFIG.title} · Cumple de Dami`,
  description: `${EVENT_CONFIG.subtitle} en ${EVENT_CONFIG.placeTitle}. Horarios, mapa e ideas de regalo.`,
  openGraph: {
    title: `${EVENT_CONFIG.title} · Cumple de Dami`,
    description: `${EVENT_CONFIG.subtitle} · ${EVENT_CONFIG.placeTitle}`,
    type: "website",
    locale: "es_AR",
    images: [
      {
        url: EVENT_CONFIG.photoUrl,
        width: 576,
        height: 1024,
        alt: EVENT_CONFIG.photoAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${EVENT_CONFIG.title} · Cumple de Dami`,
    description: `${EVENT_CONFIG.subtitle} · ${EVENT_CONFIG.placeTitle}`,
    images: [EVENT_CONFIG.photoUrl],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFBF3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${bricolage.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-sun/50 selection:text-cobalt">
        {children}
      </body>
    </html>
  );
}
