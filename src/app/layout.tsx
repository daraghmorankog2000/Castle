import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DarbyBuild — Construction Project Management",
  description: "Construction project management platform by Darby",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
