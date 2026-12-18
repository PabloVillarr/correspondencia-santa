import type { Metadata } from "next";
import { Caveat, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa",
  description:
    "Escribe tu carta al Polo Norte y recibe una postal navideña de respuesta de Santa Claus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${playfair.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen font-sans antialiased selection:bg-red-200 selection:text-red-950">
        {children}
      </body>
    </html>
  );
}
