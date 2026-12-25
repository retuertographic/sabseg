"use client"

// Loader mínimo para la exportación estática: añade la ruta base (p. ej. "/cliente" cuando la web se
// publica en retuertographic.github.io/cliente/) a las imágenes locales, que next/image no prefija.
// En la fase de optimización se sustituye por el loader de variantes WebP (skill web-relanzamiento-rgd).
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ""

export default function staticImageLoader({ src }: { src: string; width: number }) {
  if (!src.startsWith("/") || src.startsWith("//")) return src
  return `${BASE_PATH}${src}`
}
