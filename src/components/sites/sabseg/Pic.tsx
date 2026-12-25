import { withBase } from "@/lib/site";

const WIDTHS = [320, 640, 1024];

interface PicProps { file: string; alt: string; sizes: string; width?: number; height?: number; className?: string; eager?: boolean }

/** Imagen con variantes WebP generadas por scripts/build-static-images.mjs. */
export function Pic({ file, alt, sizes, width, height, className, eager }: PicProps) {
  const vector = !file.endsWith(".webp");
  const srcSet = vector || !width ? undefined : [
    ...WIDTHS.filter((w) => w < width).map((w) => `${withBase(`/sabseg/v/${file.replace(".webp", `-${w}.webp`)}`)} ${w}w`),
    `${withBase(`/sabseg/img/${file}`)} ${width}w`,
  ].join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element -- exportación estática con srcset propio
    <img src={withBase(`/sabseg/img/${file}`)} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} width={width} height={height}
      className={className} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
  );
}
