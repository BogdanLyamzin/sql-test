import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SQL Lab — Перевірка знань",
  description:
    "47 інтерактивних запитань з SQL: перевіряйте знання, розбирайте відповіді та навчайтеся у власному темпі. MySQL 8.x.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
