import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";

import { AuthProvider } from "@/providers/auth-provider";
import ServiceWorkerRegister from "@/components/PWA/ServiceWorkerRegister";
import NetworkStatusBanner from "@/components/PWA/NetworkStatusBanner";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

// Misma identidad que app/manifest.ts (nombre, descripción y color).
export const metadata: Metadata = {
  title: {
    default: BRAND.fullName,
    template: `%s · ${BRAND.name}`,
  },
  description: BRAND.description,
  applicationName: BRAND.name,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND.name,
  },
  icons: {
    icon: "/icons/icon1.png",
    apple: "/icons/icon1.png",
  },
};

export const viewport: Viewport = {
  themeColor: BRAND.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${instrumentSerif.variable}`}
    >
      <body
        className="font-sans antialiased"
        suppressHydrationWarning
      >
        <AuthProvider>
          <ServiceWorkerRegister />
          <NetworkStatusBanner />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
