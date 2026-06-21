import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Historia — AI Historical Video Generator",
  description: "Transform historical scripts into cinematic short-form videos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">H</div>
            <span className="font-semibold text-lg tracking-tight">Historia</span>
            <span className="text-gray-500 text-sm ml-1">AI Historical Video Generator</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
