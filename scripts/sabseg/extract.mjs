// Convierte los volcados del DOM de sabseg.com/es (carpeta <capturas>) en contenido limpio por ruta:
//   content/sabseg/pages/<ruta>.json + content/sabseg/{index,site,offices}.json
// Uso: node scripts/sabseg/extract.mjs <capturas>   (capturas: dom/, img/, imgmap.json, routes.json, offices.json)
import fs from "node:fs";
import * as cheerio from "cheerio";
import sharp from "sharp";

const SRC = process.argv[2];
const OUT = "content/sabseg";
const imgmap = JSON.parse(fs.readFileSync(`${SRC}/imgmap.json`, "utf8"));
const routes = JSON.parse(fs.readFileSync(`${SRC}/routes.json`, "utf8"));
const known = new Set(routes);
const bySlug = new Map(routes.map((r) => [r.split("/").pop(), r]));
const css = fs.readFileSync(`${SRC}/style.css`, "utf8");
const report = { links: {}, broken: {}, text: {} };
const count = (o, k) => (o[k] = (o[k] || 0) + 1);

// Dimensiones reales de cada imagen.
const dims = {};
for (const f of fs.readdirSync(`${SRC}/img`)) {
  if (!f.endsWith(".webp")) continue;
  const m = await sharp(`${SRC}/img/${f}`).metadata();
  const k = Math.min(1, 1600 / m.width);
  dims[f] = [Math.round(m.width * k), Math.round(m.height * k)];
}

// Errores de enlaces de la web original que aquí se corrigen.
const LINK_FIXES = {
  "/es/undefined/actualidad": "/es/actualidad",
  "/es/noticias": "/es/actualidad/noticias",
  "/es/blog": "/es/actualidad/blog",
  "/es/adell": "/es/nosotros",
};
function fixLink(raw) {
  let h = raw.trim().replace(/^https?:\/\/(www\.)?sabseg\.com(?=\/es|\/?$)/, "");
  if (/^tel:/i.test(h)) return h.replace(/\s/g, "");
  if (/^(https?:|mailto:|#)/i.test(h)) return h;
  if (!h.startsWith("/es")) return h.startsWith("/en") || h.startsWith("/pt") ? `https://www.sabseg.com${h}` : h;
  const [p0, hash] = h.split("#");
  let p = p0.split("?")[0].replace(/\/{2,}/g, "/").replace(/\/$/, "");
  if (LINK_FIXES[p]) p = LINK_FIXES[p];
  if (!known.has(p)) {
    const alt = bySlug.get(p.split("/").pop());
    if (alt) p = alt;
    else { count(report.broken, p); p = "/es"; }
  }
  const out = p + (hash ? `#${hash}` : "");
  if (out !== raw) count(report.links, `${raw} → ${out}`);
  return out;
}
// Los contadores animados parten de una cifra inicial y suben hasta la real cuando se ven en pantalla.
// Cifra inicial → cifra real, leídas en pantalla el 27/12/2026. «Propósito» publica 61 oficinas y el resto 75.
const FIGURES = { "+101k": "+350k", "+141m": "+800m", "+1,314": "+2.000", "+2,000": "+2.000", "18": "75", "180": "801", "21": "70" };
const FIGURES_BY_ROUTE = { "/es/nosotros/nuestro-proposito-y-valores": { "18": "61" } };

const clean = (s) => s.replace(/\s+/g, " ").trim();
const index = [];

for (const route of routes) {
  const file = `${SRC}/dom/${route.slice(1).replace(/\//g, "__")}.html`;
  const raw = fs.readFileSync(file, "utf8");
  const docTitle = clean(raw.match(/<!--T:([\s\S]*?)-->/)?.[1] || "");
  const $ = cheerio.load(raw.replace(/<!--(?!T:)[\s\S]*?-->/g, ""));
  const metaTag = (n) => clean($(`meta[name="${n}"],meta[property="${n}"]`).first().attr("content") || "");
  const headerClass = ($("header").attr("class") || "").replace(/\b(move|oculto|abierto|openMenu)\b/g, "").replace(/\s+/g, " ").trim();
  const modalTitle = clean($(".modal-overlay h2").first().text());
  const modalKind = $(".modal-overlay-trab").length ? "cv" : "lead";

  const body = $("<div></div>");
  let n = $("header").first().next();
  while (n.length && !n.is("footer")) { const nx = n.next(); if (!n.is(".modal-overlay,script,style")) body.append(n); n = nx; }

  // Limpieza de lo que añadían Vue, Swiper y Cal.com.
  body.find("script,style,template,.swiper-notification,.table-of-contents,.toc-mobile").remove();
  body.find(".marquee-content").removeAttr("style");
  body.find(".calcom-selector-area").parent().remove();
  body.find("number-flow-vue").each((_, e) => {
    const v = $(e).attr("aria-label");
    const f = FIGURES_BY_ROUTE[route]?.[v] || FIGURES[v] || v; if (f !== v) count(report.text, `cifra ${v} → ${f}`);
    $(e).replaceWith(`<span>${f}</span>`);
  });
  body.find("*").each((_, e) => {
    for (const a of Object.keys(e.attribs || {})) if (/^(data-v-|data-swiper|aria-current|on)/.test(a)) { if (!(a.startsWith("data-v-") && css.includes(`[${a}]`))) delete e.attribs[a]; }
    const c = e.attribs?.class;
    if (c !== undefined) {
      const k = c.split(/\s+/).filter((x) => x && !/^(router-link|swiper-(initialized|horizontal|backface|slide-|button)|cp\d|cn\d)/.test(x)).join(" ");
      if (k) e.attribs.class = k; else delete e.attribs.class;
    }
  });
  body.find(".swiper-wrapper,.swiper-slide,.barra,.itemi").removeAttr("style");
  body.find(".itemc,.itemi,#menuNav li,.acordeon-item").removeClass("active");
  body.find(".carru-text,.carru-home,.carru-img").each((_, e) => { $(e).children().first().addClass("active"); });
  body.find("#menuNav li").first().addClass("active");
  body.find(".abierto").removeClass("abierto");
  // Cronología de «Nuestra historia»: los años pasan a botones y cada nombre lleva a su ficha.
  body.find(".swiper-wrapper").each((_, e) => { if (!$(e).children().length) { console.warn("carrusel vacío en", route); $(e).closest("section.timeline").remove(); } });
  body.find(".acitem .itemc").each((i, e) => { $(e).attr("data-ficha", String(i)); e.tagName = "button"; $(e).attr("type", "button"); if (!clean($(e).text())) $(e).closest("li").remove(); });
  body.find(".acitem").each((i, e) => {
    const on = $(e).hasClass("active"); $(e).removeAttr("data-ref"); const y = $(e).find(".anio"); y.find("img").remove(); y[0].tagName = "button";
    y.attr({ type: "button", "aria-expanded": String(on), "aria-controls": `anio-${i}` }); $(e).find(".inf").attr("id", `anio-${i}`).removeAttr("style");
  });
  body.find(".timespecial a:not([href]) .mas-info").remove();
  body.find(".timespecial h3").each((_, e) => { if (!clean($(e).text())) $(e).remove(); });
  body.find(".timespecial .con-flecha").each((_, e) => { $(e).text("Más información"); });
  body.find(".perso-list").each((_, e) => { if (!clean($(e).text())) $(e).remove(); });
  body.find("p").each((_, e) => { if (!$(e).children("img,br").length && !clean($(e).text())) $(e).remove(); });

  // Migas: los separadores eran <svg> sueltos dentro de <ul>; pasan a ir dentro de su <li>.
  body.find("ul.breadcrumbs").each((_, u) => {
    $(u).children("svg").each((_, s) => { $(s).attr("aria-hidden", "true"); $(s).replaceWith($(`<li class="sep" aria-hidden="true"></li>`).append($(s).clone())); });
  });
  // La última miga apuntaba a «/undefined» en blog y legales.
  body.find("ul.breadcrumbs").each((_, u) => { const l = $(u).children("li:not(.sep)").last().find("a"); l.attr("href", route); l.attr("data-current", "1"); });
  const crumbs = body.find("ul.breadcrumbs").first().children("li:not(.sep)").map((_, li) => ({ name: clean($(li).text()), href: fixLink($(li).find("a").attr("href") || route) })).get();

  body.find("a[href]").each((_, a) => {
    const h = fixLink($(a).attr("href")); $(a).attr("href", h);
    if (/^https?:/.test(h)) { $(a).attr("target", "_blank"); $(a).attr("rel", "noopener noreferrer"); } else { $(a).removeAttr("target"); $(a).removeAttr("rel"); }
  });
  body.find("a:not([href])").each((_, a) => { a.tagName = "div"; });

  const sizesFor = (el) => {
    const c = (s) => $(el).closest(s).length > 0;
    if (c(".hero-about-image-wrapper")) return "50vw";
    if (c(".hero") || c(".producto-img")) return "100vw";
    if (c(".producto-cta")) return "95vw";
    if (c(".art-cta .cta")) return "(max-width:992px) 95vw, 1000px";
    if ($(el).is(".card-bg") || c(".produ-sec-item") || c(".web-carousel2")) return "(max-width:768px) 85vw, 413px";
    if (c(".art-ult")) return "(max-width:768px) 75vw, 340px";
    if (c(".producto-metrics-graph") || c(".marquee") || c(".card-logo-wrapper") || c(".card-content-logo") || c(".autor-avatar")) return "160px";
    return "(max-width:992px) 92vw, 680px";
  };
  body.find("img").each((_, im) => {
    const src = ($(im).attr("src") || "").split("?")[0];
    if (src.startsWith("data:")) { $(im).replaceWith('<x-pin></x-pin>'); return; }
    const local = imgmap[src];
    if (!local) { if (!src.startsWith("/img/")) count(report.broken, `img ${src}`); return; }
    const d = dims[local];
    const attrs = { "data-img": local, alt: $(im).is(".card-bg") ? "" : clean($(im).attr("alt") || ""), sizes: sizesFor(im) };
    if (/^(hero|Imagen de contacto)$/i.test(attrs.alt)) attrs.alt = "";
    if (d) { attrs.width = d[0]; attrs.height = d[1]; }
    const cls = $(im).attr("class"); if (cls) attrs.class = cls;
    im.attribs = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)]));
  });
  const firstImg = body.find(".hero img[data-img]").first(); if (firstImg.length) firstImg.attr("data-eager", "1");

  // Controles: de <div>/<span> con clic a <button>.
  body.find(".card-prev,.card-next").each((_, e) => { e.tagName = "button"; $(e).attr("type", "button"); $(e).attr("aria-label", $(e).is(".card-prev") ? "Anterior" : "Siguiente"); });
  body.find(".abrir-widget").each((_, e) => { e.tagName = $(e).children("figure").length ? "div" : "button"; if (e.tagName === "button") $(e).attr("type", "button"); else { $(e).attr("role", "button"); $(e).attr("tabindex", "0"); } });
  body.find(".art-cta .cta").each((_, e) => { $(e).addClass("abrir-widget"); $(e).attr("role", "button"); $(e).attr("tabindex", "0"); });
  body.find(".compartir .texto").each((_, e) => { e.tagName = "button"; $(e).attr("type", "button"); });
  body.find(".mod-expertos .abrir, .web-carousel .abrir").each((_, e) => { e.tagName = "button"; $(e).attr("type", "button"); $(e).attr("aria-label", `Ver perfil de ${clean($(e).siblings("h3").text())}`); });
  body.find(".acordeon-item").each((i, e) => {
    const h = $(e).find(".sup h3").first(); const id = `faq-${i + 1}`;
    h.html(`<button type="button" aria-expanded="false" aria-controls="${id}">${h.html()}</button>`); $(e).find(".inf").attr("id", id);
  });
  body.find("#menuNav li[data-to]").each((_, li) => { const id = $(li).attr("data-to"); if (!body.find(`[id="${id}"]`).length) { $(li).remove(); return; } $(li).removeAttr("data-to"); $(li).html(`<a href="#${id}">${$(li).html()}</a>`); });
  body.find(".card__inner").attr("data-panel", "1");
  // Notas repetidas del título dentro de h2 (<h2><p>…</p></h2>).
  body.find("h2 > p, h3 > p").each((_, p) => { p.tagName = "span"; });
  body.find("strong > p").each((_, p) => { const s = $(p).parent(); s.replaceWith($(p).addClass("fuerte")); });
  body.find("[id]").each((_, e) => { const id = $(e).attr("id"); if (body.find(`[id="${id}"]`).first()[0] !== e) $(e).removeAttr("id"); });

  body.find("h1,h2,h3,h4").each((_, h) => { if (!$(h).text().trim() && !$(h).find("img").length) $(h).remove(); });
  let last = 1; // Saltos de nivel: se corrige el nivel que anuncian los lectores de pantalla sin tocar el diseño.
  body.find("h1,h2,h3,h4,h5").each((_, h) => { const n = Number(h.tagName[1]); if (n > last + 1) { $(h).attr("aria-level", String(last + 1)); last += 1; } else last = n; });
  body.find('a[href=""],a:not([href])').each((_, a) => $(a).replaceWith($(a).contents()));
  body.find(".legales").each((_, l) => { if (!$(l).find("a").length) $(l).closest(".page-content").remove(); });
  // Bloques «Tags» sin ninguna etiqueta dentro.
  body.find(".tags,.tags2").each((_, t) => { if ($(t).find(".titu-tags").length && !$(t).children().not(".titu-tags").text().trim()) $(t).remove(); });
  body.find("p").each((_, p) => { const h = $(p).html(); if (/especialistas en (Blog|Eventos)\b/.test(h)) $(p).html(h.replace(/especialistas en (Blog|Eventos)\b/, "especialistas")); });
  // Zonas que dibuja React.
  if (route === "/es/seguros") { // El original repetía la lista entera en un carrusel solo para móvil.
    body.find(".produ-sec-lista").replaceWith("<x-seguros></x-seguros>"); body.find(".distri-sup").removeClass("distri-sup"); body.find("section.distri-inf").remove();
  }
  body.find(".mod-contacto .col-form form").replaceWith("<x-contact-form></x-contact-form>");
  if (route === "/es/oficinas") { body.find(".ofi-sup,.mapa-tabs,.ofi-mid,.ofi-inf").each((i, e) => { if (i === 0) $(e).replaceWith("<x-offices></x-offices>"); else $(e).remove(); }); }
  body.find("video").each((i, v) => { const s = $(v).attr("src"); const corp = s.includes("byaEq4"); const w = $(v).closest(".video-wrap"); (corp ? w : $(v)).replaceWith(corp ? '<div class="video-wrap"><x-video name="corporativo"></x-video></div>' : '<x-bg-video></x-bg-video>'); });

  // Índice de contenidos de los artículos del blog.
  const isArticle = /^\/es\/actualidad\/(blog\/[^/]+|noticias|eventos)\/[^/]+$/.test(route);
  const toc = [];
  if (isArticle) body.find(".formato-noti h2,.formato-noti h3").each((i, h) => {
    const t = clean($(h).text()); if (!t) { $(h).remove(); return; }
    const id = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || `s${i}`;
    $(h).attr("id", id); toc.push({ id, text: t, level: Number(h.tagName[1]) });
  });

  const h1 = clean(body.find("h1").first().text());
  let title = clean((docTitle || metaTag("og:title") || h1).replace(/\s*\|\s*Sabseg\s*$/i, "").replace(/\s*\|\s*Sabseg\s*$/i, ""));
  if (!title || (title === "Correduría de seguros especializada líder en Iberia" && route !== "/es")) title = h1;
  const intro = clean(body.find(".hero .intro, .blog-inf .desta, .formato").first().text());
  const description = (metaTag("description") || intro || `${h1}. SABSEG, correduría de seguros.`).slice(0, 300);
  const faqs = body.find(".producto-faqs .acordeon-item").map((_, e) => ({ q: clean($(e).find(".sup h3").text()), a: clean($(e).find(".inf").text()) })).get();
  const kind = /^\/es\/(seguros|especialidades|sectores)\/[^/]+$/.test(route) ? "producto" : isArticle ? "articulo" : "pagina";
  const page = {
    route, kind, title, h1, description, headerClass, crumbs, toc: toc.length > 2 && route.includes("/blog/") ? toc : [], faqs,
    og: body.find("img[data-img$='.webp']").first().attr("data-img") || null,
    date: isArticle ? clean(body.find(".bloque-fecha .izq div").last().text()) : null,
    modal: { kind: modalKind, title: modalTitle || (kind === "producto" ? `Contacta con nuestros especialistas en ${h1}` : "Contacta con nuestros especialistas") },
    html: body.html().replace(/\n\s*\n/g, "\n"),
  };
  fs.writeFileSync(`${OUT}/pages/${route.slice(1).replace(/\//g, "__")}.json`, JSON.stringify(page, null, 1));
  index.push({ route, kind, title: h1, description: intro.slice(0, 160), date: page.date });
}
fs.writeFileSync(`${OUT}/index.json`, JSON.stringify(index, null, 1));

// Menús, tal cual, a partir de la cabecera de una página.
{
  const $ = cheerio.load(fs.readFileSync(`${SRC}/dom/es__contacto.html`, "utf8"));
  const list = (id) => $(`#${id} .row .col`).map((_, c) => [$(c).find("li a").map((_, a) => ({ text: clean($(a).text()), href: fixLink($(a).attr("href")) })).get()]).get();
  const cols = (id) => $(`#${id} .row .col`).toArray().map((c) => $(c).find("li a").toArray().map((a) => ({ text: clean($(a).text()), href: fixLink($(a).attr("href")) })));
  void list;
  fs.writeFileSync(`${OUT}/site.json`, JSON.stringify({ especialidades: cols("submenuEspe"), sectores: cols("submenuSect"), actualidad: cols("submenuNews"), nosotros: cols("submenuNosotros"), logo: $("header .logo svg").html(), legal: $(".legales-texto").text() }, null, 1));
}
fs.writeFileSync(`${SRC}/report.json`, JSON.stringify(report, null, 1));
console.log(index.length, "páginas ·", Object.keys(report.links).length, "enlaces corregidos · sin destino:", report.broken, report.text);
