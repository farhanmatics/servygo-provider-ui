import type { Metadata, Viewport } from "next";
import { cormorant, outfit } from "./fonts";
import { AuthProvider } from "@/lib/auth/auth-provider";
import { ToastViewport } from "@/components/ui/toast";
import { OfflineBanner } from "@/components/system/offline-banner";
import { ConsentBanner } from "@/components/system/consent-banner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Servygo · Provider portal",
    template: "%s · Servygo",
  },
  description:
    "Run every stage of your service business — bids, schedule, execution, payouts — from one calm workspace.",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf2db",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-cream font-sans text-body">
        {/* Skip link for keyboard users */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-forest focus:px-4 focus:py-2 focus:text-cream focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <OfflineBanner />
          {children}
          <ToastViewport />
          <ConsentBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
