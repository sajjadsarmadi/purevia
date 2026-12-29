import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Purevia | زیرساخت اولیه",
  description: "نمونه فنی مرحله ۱.۱ پیوریوا"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
