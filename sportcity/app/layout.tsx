import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import NavMenu from "@/components/NavMenu";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "Кабінет тренера",
  description: "Плани клієнтів замість зошита",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full bg-paper text-ink">
        <NavMenu />
        {children}
      </body>
    </html>
  );
}
