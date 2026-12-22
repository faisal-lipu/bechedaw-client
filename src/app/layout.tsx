import type { Metadata } from "next";
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { BechedawAssistant } from "@/components/ai/BechedawAssistant";
import { LayoutShell } from "@/components/layout/LayoutShell";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Community Buy & Sell Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Discover verified pre-owned goods, connect with trusted local sellers, and trade securely on Bechedaw.com.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AuthProvider>
          <LayoutShell>{children}</LayoutShell>
          <BechedawAssistant />
        </AuthProvider>
        <Toaster
          richColors
          position="top-right"
          duration={10000}
          toastOptions={{ duration: 10000 }}
        />
      </body>
    </html>
  );
}
