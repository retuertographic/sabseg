// Relaciona cada seguro con su familia y sectores leyendo los enlaces de las propias páginas. Salida: content/sabseg/catalogo.json
import fs from "node:fs";
const page = (r) => JSON.parse(fs.readFileSync(`content/sabseg/pages/${r.slice(1).replace(/\//g, "__")}.json`, "utf8"));
const idx = JSON.parse(fs.readFileSync("content/sabseg/index.json", "utf8"));
const plain = (s) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const links = (r) => new Set([...page(r).html.matchAll(/href="(\/es\/seguros\/[^"#]+)"/g)].map((m) => m[1]));
const short = { "arte-y-grandes-patrimonios": "Arte y patrimonio", "construccion-e-ingenieria": "Construcción", "danos-materiales": "Daños materiales", "directivos-y-altos-cargos": "Directivos", empresas: "Empresas", entretenimiento: "Entretenimiento", nautica: "Náutica", particulares: "Particulares", "responsabilidad-civil": "Responsabilidad civil", "seguro-de-caucion": "Caución y avales", "seguro-de-credito": "Crédito", "seguros-agropecuarios": "Agro", "seguros-alquiler-e-inmobiliarios": "Inmobiliario" };
const sectors = { "sector-agropecuario": "Agropecuario", "sector-construccion-e-ingenieria": "Construcción e ingeniería", "sector-deporte": "Deporte", "sector-industrial": "Industrial", "sector-inmobiliario-y-patrimonial": "Inmobiliario", "sector-instituciones-culturales": "Cultura", "sector-ma-fusiones-y-adquisiciones": "Fusiones y adquisiciones", "sector-maritimo": "Marítimo", "sector-pymes-y-autonomos": "Pymes y autónomos", "sector-retail": "Comercio", "sector-servicios-profesionales": "Servicios profesionales", "sector-tecnologia-y-media": "Tecnología y media" };
const fam = Object.fromEntries(Object.keys(short).map((k) => [k, links(`/es/especialidades/${k}`)]));
const sec = Object.fromEntries(Object.keys(sectors).map((k) => [k, links(`/es/sectores/${k}`)]));
// Los que ninguna especialidad enlaza se asignan por el nombre del propio seguro.
const byName = [[/caucion|aval|fianza|cantidades/, "seguro-de-caucion"], [/credito|exceso-de-perdidas/, "seguro-de-credito"], [/arte|colecciones|exposiciones|galerias|prestamos/, "arte-y-grandes-patrimonios"], [/rc-|responsabilidad/, "responsabilidad-civil"], [/construccion|montaje|decenal|maquinaria/, "construccion-e-ingenieria"], [/yates|tripulaciones|maritim|buques/, "nautica"], [/agric|pecuari|forestal|acuicol|agro/, "seguros-agropecuarios"], [/giras|producciones|eventos/, "entretenimiento"], [/alquiler|inmobiliari|vivienda|impago|defensa-juridica/, "seguros-alquiler-e-inmobiliarios"], [/todo-riesgo|multiriesgo/, "danos-materiales"], [/dyo|key-man|secuestro/, "directivos-y-altos-cargos"], [/m-?a-fusiones|manifestaciones|fiscal|contingentes|single-risk|compromiso|colectivos|accidentes$/, "empresas"], [/hogar|salud|vida|mascotas|viajes|ahorro|auto|vehiculos|dependencia/, "particulares"]];
const items = idx.filter((p) => p.route.startsWith("/es/seguros/")).map((p) => {
  const slug = p.route.split("/").pop();
  let f = Object.keys(fam).filter((k) => fam[k].has(p.route)); let auto = false;
  if (!f.length) { f = byName.filter(([re]) => re.test(slug)).slice(0, 1).map((x) => x[1]); auto = true; }
  if (!f.length) console.log("sin familia:", slug);
  const lead = plain(page(p.route).html.match(/<h1[^>]*>.*?<\/h1>\s*(?:<p>|<div class="formato">)(.*?)<\/(?:p|div)>/s)?.[1] ?? "") || p.description;
  return { r: p.route, t: p.title, d: lead.length > 170 ? `${lead.slice(0, 167).replace(/\s\S*$/, "")}…` : lead, f, s: Object.keys(sec).filter((k) => sec[k].has(p.route)), auto };
}).sort((a, b) => a.t.localeCompare(b.t, "es"));
console.log(items.length, "seguros; asignados por nombre:", items.filter((i) => i.auto).map((i) => `${i.r.slice(12)}→${i.f}`).join(", "));
fs.writeFileSync("content/sabseg/catalogo.json", JSON.stringify({ familias: short, sectores: sectors, seguros: items.map(({ r, t, d, f, s }) => ({ r, t, d, f, s })) }, null, 1));
