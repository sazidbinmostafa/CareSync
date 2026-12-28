import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/layout/navbar";
import ThemeProvider from "@/components/providers/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CareSync | Your Health. Our Priority.",
  description:
    "CareSync connects patients with verified medical specialists for discovery, booking, and secure online consultations.",
};

const currentYear = new Date().getFullYear();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider>
          <Suspense
            fallback={
              <div className="h-20.5 w-full bg-[#071D43] dark:bg-[#040d1f]" aria-hidden="true" />
            }
          >
            <Navbar />
          </Suspense>
          {children}
          <Footer year={currentYear} />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}