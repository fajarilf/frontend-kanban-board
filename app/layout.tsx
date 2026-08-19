import type { Metadata } from "next";
import Link from "next/link";
import { Space_Grotesk, Inter } from "next/font/google";
import { ConfirmProvider } from "@/components/ConfirmDialog";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kanban",
  description: "A lightweight, self-hosted alternative to Jira.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <ConfirmProvider>
          <header className="flex items-center justify-between px-6 py-4 border-b border-hairline">
            <Link href="/" className="font-display text-lg tracking-tight">
              Kanban
            </Link>
            <nav className="text-sm text-muted">
              <Link href="/" className="hover:text-ink">
                Projects
              </Link>
            </nav>
          </header>
          <main className="flex-1">{children}</main>
        </ConfirmProvider>
      </body>
    </html>
  );
}
