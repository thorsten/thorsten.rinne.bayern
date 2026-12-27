import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thorsten.rinne.bayern"),
  title: "Thorsten Rinne · Software, die ich gebaut habe",
  description:
    "Open Source, Energie-Software und Web-Apps für Schwabmünchen: die Projekte von Thorsten Rinne mit Stand, Lizenz und Aktivität direkt aus GitHub.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Thorsten Rinne · Software, die ich gebaut habe",
    description: "Projekte mit Stand, Lizenz und Aktivität direkt aus GitHub.",
    url: "/",
    locale: "de_DE",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f4f5f7" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
