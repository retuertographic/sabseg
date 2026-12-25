import fs from "node:fs";
import path from "node:path";
import index from "../../content/sabseg/index.json";

export interface Crumb { name: string; href: string }
export interface PageData {
  route: string;
  kind: "producto" | "articulo" | "pagina";
  title: string;
  h1: string;
  description: string;
  headerClass: string;
  crumbs: Crumb[];
  toc: { id: string; text: string; level: number }[];
  faqs: { q: string; a: string }[];
  og: string | null;
  date: string | null;
  modal: { kind: "lead" | "cv"; title: string };
  html: string;
}
export interface IndexEntry { route: string; kind: string; title: string; description: string; date: string | null }

export const allPages = index as IndexEntry[];

/** Direcciones de la web original que repetían contenido o mostraban la portada: redirigen a la correcta. */
export const ALIASES: Record<string, string> = {
  "/es/blog": "/es/actualidad/blog",
  "/es/noticias": "/es/actualidad/noticias",
  "/es/producto/seguro-de-caucion-para-empresas-de-seguridad": "/es/seguros/seguro-de-caucion-para-empresas-de-seguridad",
  "/es/producto/seguros-para-embarcaciones-yates-y-megayates": "/es/seguros/seguros-para-embarcaciones-yates-y-megayates",
  ...Object.fromEntries(
    allPages.filter((p) => /^\/es\/actualidad\/blog\/[^/]+\/[^/]+$/.test(p.route)).map((p) => [`/es/actualidad/blog/${p.route.split("/").pop()}`, p.route]),
  ),
};

export function getPage(route: string): PageData | null {
  if (!allPages.some((p) => p.route === route)) return null;
  const file = path.join(process.cwd(), "content/sabseg/pages", `${route.slice(1).replace(/\//g, "__")}.json`);
  return JSON.parse(fs.readFileSync(file, "utf8")) as PageData;
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** «16 Diciembre 2026» → «2026-12-16». */
export function isoDate(text: string | null): string | null {
  const m = text?.match(/(\d{1,2})\s+(?:de\s+)?([a-záéíóú]+)\s+(?:de\s+)?(\d{4})/i);
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  return m && month >= 0 ? `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}
