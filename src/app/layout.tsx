import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Mubfilter",
  description: "Asisten AI resmi MUB Filters — produk, spesifikasi, dan layanan",
};

export const viewport: Viewport = {
  themeColor: "#050b16",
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
    <html lang="id" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <div className="aurora" aria-hidden>
          <span className="aurora-blob aurora-blob-a" />
          <span className="aurora-blob aurora-blob-b" />
          <span className="aurora-blob aurora-blob-c" />
          <span className="aurora-grid" />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
