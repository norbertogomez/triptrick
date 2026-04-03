import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Triptrick Backend",
  description: "Flight deals discovery backend"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
