import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auth Dashboard",
  description: "Authentication dashboard with multiple login methods",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
