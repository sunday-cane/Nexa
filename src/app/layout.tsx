import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/nexa/ServiceWorkerRegister";
import { NexaProvider } from "@/hooks/useNexaStore";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-nexa",
});

export const metadata: Metadata = {
  title: "NEXA — The Ghost Network",
  description:
    "Post your builds under a ghost identity. Discover creators on the anomalous network without metadata or tracking.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "NEXA",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "NEXA — The Ghost Network",
    description: "Post your builds under a ghost identity. Discover creators on the anomalous network.",
    url: "https://nexa.network",
    siteName: "NEXA",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXA — The Ghost Network",
    description: "Post your builds under a ghost identity.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <NexaProvider>
          <ServiceWorkerRegister />
          {children}
        </NexaProvider>
      </body>
    </html>
  );
}
