import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ryanair — Practice Booking Site",
  description: "A practice flight booking site for learning purposes",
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
