import { allPages } from "@/lib/pages";
import { absolute, EMAIL, PHONE_LABEL } from "@/lib/site";

export const dynamic = "force-static";
export function GET() {
  const sec = (title: string, re: RegExp) => `## ${title}\n${allPages.filter((p) => re.test(p.route)).map((p) => `- [${p.title}](${absolute(p.route)})${p.description ? `: ${p.description}` : ""}`).join("\n")}\n`;
  const body = ["# SABSEG\n\n> Correduría de seguros especializada con presencia en España, Portugal e Italia.\n", `Contacto: ${EMAIL} · ${PHONE_LABEL}\n`, sec("Especialidades", /^\/es\/especialidades/), sec("Sectores", /^\/es\/sectores/), sec("Seguros", /^\/es\/seguros/), `## Diccionario\n- [Diccionario de seguros](${absolute("/es/diccionario-de-seguros")}): términos de seguros en palabras sencillas\n`, sec("Actualidad", /^\/es\/actualidad/), sec("Empresa", /^\/es\/(nosotros|oficinas|contacto)/)].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
