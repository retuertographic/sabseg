// Índice del buscador (public/sabseg/buscador.json) a partir de content/sabseg/index.json.
import fs from "node:fs";
const idx = JSON.parse(fs.readFileSync("content/sabseg/index.json", "utf8")).filter((p) => p.route !== "/es" && !p.route.includes("/legal/"));
const w = (r) => (/\/(seguros|especialidades|sectores)\//.test(r) ? 0 : /\/actualidad\//.test(r) ? 2 : 1);
idx.sort((a, b) => w(a.route) - w(b.route) || a.title.localeCompare(b.title, "es"));
idx.push({ title: "Diccionario de seguros", route: "/es/diccionario-de-seguros", description: "glosario términos póliza prima franquicia tomador" });
fs.writeFileSync("public/sabseg/buscador.json", JSON.stringify(idx.map((p) => ({ t: p.title, h: p.route, k: p.description.slice(0, 90) }))));
