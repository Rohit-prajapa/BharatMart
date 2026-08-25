import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NexCart",
    template: "%s | NexCart",
  },

  description:
    "NexCart - Smart, secure and convenient online shopping platform.",

  applicationName: "NexCart",

  keywords: [
    "NexCart",
    "online shopping",
    "e-commerce",
    "shopping",
    "products",
  ],

  icons: {
    icon: "/nexCart.png",
    shortcut: "/nexCart.png",
    apple: "/nexCart.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <CartProvider>
          <WishlistProvider>
            <Navbar />

            <main className="flex-1">{children}</main>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}