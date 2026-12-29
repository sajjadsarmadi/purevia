import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Purevia | کاتالوگ اختصاصی",
  description: "کاتالوگ فارسی و قابل توسعه Purevia",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: { title: "Purevia | کاتالوگ اختصاصی", description: "کاتالوگ فارسی و قابل توسعه Purevia", type: "website" },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
