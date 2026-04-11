import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Evolution FC",
  description: "Calculateur global et calculateurs par statistique pour EA FC 26."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
