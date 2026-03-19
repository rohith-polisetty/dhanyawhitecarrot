import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Careers Page Builder",
    template: "%s | Careers Page Builder"
  },
  description: "A multi-tenant SaaS app for recruiters to build branded careers pages."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-100 text-slate-950 antialiased">{children}</body>
    </html>
  );
}

