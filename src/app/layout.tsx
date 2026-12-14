import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import Providers from "@/components/providers";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: {
    default: "Guppshup Loyalty - Customer Loyalty & Rewards Platform",
    template: "%s | Guppshup Loyalty",
  },
  description: "Guppshup Loyalty is a white-label loyalty, points and rewards platform for any business — shops, salons, cafes, services and more.",
  keywords: ["loyalty", "rewards", "scratch cards", "customer management", "CRM", "white label"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
