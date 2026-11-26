import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "AI Quality Audit Academy", template: "%s · AI Quality Audit Academy" },
  description:
    "Day-wise learning hub for AI-Powered Quality Auditing & Assurance: resources, industry use cases, prompt library, analytics lab, toolkit and a BYOK Groq AI assistant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} antialiased`}>
      <body className="min-h-screen overflow-x-clip font-sans">
        <div className="backdrop" />
        <SiteHeader />
        <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">{children}</main>
        <footer className="no-print border-t border-[var(--line)] bg-white/60 py-8 text-center text-sm text-[var(--ink-2)]">
          AI Quality Audit Academy · 16-hour programme companion · Your progress and API key stay in your browser.
        </footer>
      </body>
    </html>
  );
}
