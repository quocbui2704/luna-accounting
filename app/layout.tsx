import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luna Accounting • Soul Music Group / Orbital Music Group",
  description: "Financial Operating System for Music Business",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
