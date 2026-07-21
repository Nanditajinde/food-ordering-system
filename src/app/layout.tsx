import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "GrubTribe — Order Different. Eat Different.",
  description: "A gamified social food ordering and discovery platform built for Gen-Z. Tinder-style dish swiping, collaborative live squad ordering, drop countdowns, and spin-the-wheel rewards.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className={`${outfit.variable} min-h-full flex flex-col antialiased`}>
        {children}
      </body>
    </html>
  );
}
