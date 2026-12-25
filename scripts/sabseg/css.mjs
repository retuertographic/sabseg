// Depura la hoja de estilos original: quita reglas sin uso, librerías (Mapbox, intl-tel-input, Swiper) y fuentes. Uso: node scripts/sabseg/css.mjs <style.css>
import fs from "node:fs"; import { PurgeCSS } from "purgecss";
let css = fs.readFileSync(process.argv[2], "utf8");
css = css.replace(/@font-face\{[^}]*\}/g, "").replaceAll("Jokker Web", "var(--font-jokker)").replace(/url\(\.\/(fondo-[a-z-]+)\.[\w-]+\.svg\)/g, 'url("../../public/sabseg/css/$1.svg")').replace(/html\{font-size:10px\}/, "html{font-size:62.5%}");
const pages = fs.readdirSync("content/sabseg/pages").map((f) => ({ raw: JSON.parse(fs.readFileSync(`content/sabseg/pages/${f}`)).html + " " + JSON.parse(fs.readFileSync(`content/sabseg/pages/${f}`)).headerClass, extension: "html" }));
const [r] = await new PurgeCSS().purge({ content: [...pages, "src/**/*.tsx"], css: [{ raw: css }], variables: true, keyframes: true,
  safelist: { standard: ["html", "body", "active", "abierto", "show", "move", "oculto", "openMenu", "seve", "error", "swiper-button-disabled", "toc-lista"], deep: [/^data-v/] }, blocklist: [/mapbox/, /^iti/, /^vti/, /vue-tel/, /calcom/, /mapeador/, /map-search/] });
fs.writeFileSync("src/app/sabseg.css", `/* Generado por scripts/sabseg/css.mjs a partir de la hoja original. No editar a mano: los cambios van en ajustes.css */\n${r.css}`);
console.log(css.length, "→", r.css.length);
