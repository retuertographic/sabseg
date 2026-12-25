import type { MetadataRoute } from "next";
import { allPages, isoDate } from "@/lib/pages";
import { absolute } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absolute("/es/diccionario-de-seguros"), priority: 0.7 }, ...allPages.map((p) => ({ url: absolute(p.route), lastModified: isoDate(p.date) ?? undefined, priority: p.route === "/es" ? 1 : p.kind === "producto" ? 0.8 : 0.6 }))];
}
