// Genera las variantes WebP de 320, 640 y 1024 px que usa <Pic> (srcset). Lo ejecuta el workflow antes del build.
import fs from "node:fs"; import path from "node:path"; import sharp from "sharp";
const src = "public/sabseg/img"; const out = "public/sabseg/v"; const W = [320, 640, 1024];
fs.mkdirSync(out, { recursive: true }); const q = fs.readdirSync(src).filter((f) => f.endsWith(".webp")); let i = 0, n = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < q.length) { const f = q[i++]; const { width } = await sharp(path.join(src, f)).metadata();
  for (const w of W) { const o = path.join(out, f.replace(".webp", `-${w}.webp`)); if (w >= width || fs.existsSync(o)) continue; await sharp(path.join(src, f)).resize(w).webp({ quality: 72 }).toFile(o); n++; } } }));
console.log(n, "variantes");
