import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spring Plus ERP | Wondwesen",
  description: "Spring Plus construction ERP management system",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
