import type { Metadata } from "next";
export const metadata: Metadata = { title: "Purevia | گالری سیستم طراحی", robots: { index: false, follow: false } };
export default function DesignSystemLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
