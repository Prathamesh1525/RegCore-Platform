import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AlertBanner from "./components/AlertBanner";
import HeaderNav from "./components/HeaderNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RegCore Platform",
  description: "Enterprise Regulatory Engine & Data Lineage System",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 overflow-x-hidden">
        <AlertBanner />
        <HeaderNav />
        <div className="flex-1 w-full flex flex-col overflow-x-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}