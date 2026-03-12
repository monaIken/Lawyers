import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/components/language-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "شبكة المحامين المصريين - Egyptian Lawyers Network",
  description: "المنصة الأولى لربط المحامين المصريين وتسهيل التعاون بينهم. ابحث عن محامين، أنشئ مهام، واحصل على مساعدة قانونية سريعة.",
  keywords: ["محامين", "مصر", "قانون", "مهام قانونية", "محاكم مصر", "نقابة المحامين"],
  authors: [{ name: "شبكة المحامين المصريين" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "شبكة المحامين المصريين",
    description: "المنصة الأولى لربط المحامين المصريين وتسهيل التعاون بينهم",
    url: "https://lawyers-network.eg",
    siteName: "شبكة المحامين المصريين",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "شبكة المحامين المصريين",
    description: "المنصة الأولى لربط المحامين المصريين وتسهيل التعاون بينهم",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <LanguageProvider>
          {children}
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  );
}
