import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/site";
import { Interactions } from "@/components/sites/sabseg/Interactions";
import "./sabseg.css";
import "./ajustes.css";

const jokker = localFont({
  src: [
    { path: "../fonts/jokker-regular.woff2", weight: "400" },
    { path: "../fonts/jokker-medium.woff2", weight: "500" },
    { path: "../fonts/jokker-semibold.woff2", weight: "700" },
  ],
  variable: "--font-jokker", display: "swap", adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: "Correduría de seguros especializada líder en Iberia | Sabseg", template: "%s | Sabseg" },
  description: "SABSEG, correduría de seguros especializada líder en Iberia.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2e5c82" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={jokker.variable} data-scroll-behavior="smooth">
      <body>
        <a className="saltar" href="#contenido">Saltar al contenido</a>
        {children}
        <Interactions />
      </body>
    </html>
  );
}
