// Prepara las imágenes descargadas: máximo 1600 px y WebP q72 en public/sabseg/img. Uso: node scripts/sabseg/images.mjs <img>
import fs from "node:fs"; import path from "node:path"; import sharp from "sharp";
const src = process.argv[2]; const out = "public/sabseg/img"; const used = new Set();
for (const f of fs.readdirSync("content/sabseg/pages")) for (const m of fs.readFileSync(`content/sabseg/pages/${f}`, "utf8").matchAll(/data-img=\\"([^\\"]+)/g)) used.add(m[1]);
const q = [...used]; let i = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < q.length) { const f = q[i++]; const o = path.join(out, f); if (fs.existsSync(o)) continue;
  if (!f.endsWith(".webp")) { fs.copyFileSync(path.join(src, f), o); continue; }
  await sharp(path.join(src, f)).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(o); } }));
console.log(q.length, "imágenes");
