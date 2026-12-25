import type { NextConfig } from "next";

/*
 * STATIC_EXPORT=1 genera un sitio estático en ./out (GitHub Pages, lo usa .github/workflows/pages.yml).
 * NEXT_PUBLIC_BASE_PATH fija la subruta si no hay dominio propio (p. ej. "/cliente"); con dominio, vacío.
 * Sin STATIC_EXPORT se compila como servidor Node standalone.
 *
 * Imágenes: src/lib/image-loader.ts solo añade la ruta base (next/image no la añade en el export).
 * En la fase de optimización se sustituye por el loader de variantes WebP de
 * scripts/build-static-images.mjs (plantillas de la skill web-relanzamiento-rgd).
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const staticConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_STATIC_EXPORT: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
};

const serverConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
};

export default staticExport ? staticConfig : serverConfig;
