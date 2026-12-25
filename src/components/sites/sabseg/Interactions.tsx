"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const $$ = <T extends HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const scroller = (el: Element) => el.closest(".cards, .cards-wrapper, .container, section")?.querySelector<HTMLElement>(".swiper") ?? el.closest("section")?.querySelector<HTMLElement>(".swiper") ?? null;

function openLead() { window.dispatchEvent(new Event("sabseg:lead")); }

async function share(btn: HTMLElement) {
  const data = { title: document.title, url: location.href };
  if (navigator.share) { await navigator.share(data).catch(() => {}); return; }
  await navigator.clipboard?.writeText(data.url).catch(() => {});
  const label = btn.querySelector("span");
  if (label) { const old = label.textContent; label.textContent = "Enlace copiado"; setTimeout(() => { label.textContent = old; }, 2000); }
}

function onClick(e: MouseEvent) {
  const t = e.target as HTMLElement;
  const hit = (s: string) => t.closest<HTMLElement>(s);
  let el: HTMLElement | null;
  if ((el = hit(".card-prev, .card-next"))) {
    const sw = scroller(el); const slide = sw?.querySelector<HTMLElement>(".swiper-slide");
    if (sw && slide) sw.scrollBy({ left: (slide.offsetWidth + (parseFloat(getComputedStyle(slide).marginRight) || 0)) * (el.classList.contains("card-prev") ? -1 : 1), behavior: "smooth" });
  } else if (hit(".abrir-widget")) openLead();
  else if ((el = hit(".acordeon-item .sup"))) {
    const item = el.parentElement!; const inf = item.querySelector<HTMLElement>(".inf")!; const on = item.classList.toggle("active");
    inf.style.maxHeight = on ? `${inf.scrollHeight}px` : ""; item.querySelector("button")?.setAttribute("aria-expanded", String(on));
  } else if ((el = hit(".acitem .anio, .acitem .itemc"))) {
    const item = el.closest(".acitem")!; const year = el.matches(".anio") ? el.textContent?.trim() : null;
    $$(".acitem", item.parentElement!).forEach((x) => { x.classList.toggle("active", x === item); x.querySelector(".anio")?.setAttribute("aria-expanded", String(x === item)); });
    const sw = el.closest("section")?.querySelector<HTMLElement>(".swiper"); const slides = sw ? $$(".swiper-slide", sw) : [];
    const to = year ? slides.find((x) => x.querySelector("h2")?.textContent === year) : slides[Number(el.dataset.ficha)];
    if (sw && to) sw.scrollTo({ left: to.offsetLeft - slides[0].offsetLeft, behavior: "smooth" });
  } else if ((el = hit(".web-carousel .abrir"))) el.parentElement?.classList.toggle("abierto");
  else if ((el = hit(".compartir .texto"))) void share(el);
  else if ((el = hit(".titu-tags"))) el.parentElement?.classList.toggle("abierto");
}

/** Bloques numerados que avanzan solos (Coberturas, portada). Se paran al pasar el ratón o si no están a la vista. */
function autoSteps(root: HTMLElement): () => void {
  const items = $$(".itemc", root); if (items.length < 2) return () => {};
  const imgs = $$(".carru-img .itemi", root.closest("section") ?? root);
  let i = 0, p = 0, visible = false, hover = false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = (n: number) => { i = n; p = 0; items.forEach((x, k) => { x.classList.toggle("active", k === n); const b = x.querySelector<HTMLElement>(".barra"); if (b) b.style.width = k === n && calm ? "100%" : "0%"; }); imgs.forEach((x, k) => x.classList.toggle("active", k === n)); };
  const off = items.map((x, k) => { const f = () => show(k); x.addEventListener("click", f); return () => x.removeEventListener("click", f); });
  const enter = () => { hover = true; }; const leave = () => { hover = false; };
  root.addEventListener("mouseenter", enter); root.addEventListener("mouseleave", leave);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.3 }); io.observe(root);
  const timer = calm ? 0 : window.setInterval(() => { if (!visible || hover || document.hidden) return; p += 7; const b = items[i].querySelector<HTMLElement>(".barra"); if (b) b.style.width = `${Math.min(p, 100)}%`; if (p > 107) show((i + 1) % items.length); }, 400);
  return () => { clearInterval(timer); io.disconnect(); off.forEach((f) => f()); root.removeEventListener("mouseenter", enter); root.removeEventListener("mouseleave", leave); };
}

function arrows(sw: HTMLElement): () => void {
  sw.style.scrollPaddingInline = getComputedStyle(sw).paddingLeft; sw.classList.add("con-enganche");
  const root = sw.closest(".cards, .cards-wrapper")?.querySelector(".card-prev") ? sw.closest(".cards, .cards-wrapper") : sw.closest("section");
  const prev = root?.querySelector<HTMLButtonElement>(".card-prev"), next = root?.querySelector<HTMLButtonElement>(".card-next");
  if (!prev || !next) return () => {};
  const upd = () => { const max = sw.scrollWidth - sw.clientWidth - 2; prev.parentElement?.classList.toggle("sin-flechas", max <= 0); for (const [b, d] of [[prev, sw.scrollLeft <= 2], [next, sw.scrollLeft >= max]] as const) { b.disabled = d; b.classList.toggle("swiper-button-disabled", d); } };
  upd(); sw.addEventListener("scroll", upd, { passive: true }); const ro = new ResizeObserver(upd); ro.observe(sw);
  return () => { sw.removeEventListener("scroll", upd); ro.disconnect(); };
}

/** Marca en la barra de secciones del producto la que se está leyendo. */
function spy(): () => void {
  const links = $$<HTMLAnchorElement>("#menuNav li a, .toc-item a"); if (!links.length) return () => {};
  const pairs = links.map((a) => [a.closest("li, .toc-item")!, document.getElementById(decodeURIComponent(a.hash.slice(1)))] as const).filter((x) => x[1]);
  const f = () => { let cur = 0; pairs.forEach(([, s], k) => { if (s!.getBoundingClientRect().top < 220) cur = k; }); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = pairs.length - 1; pairs.forEach(([li], k) => li.classList.toggle("active", k === cur)); };
  addEventListener("scroll", f, { passive: true }); f(); return () => removeEventListener("scroll", f);
}

/** Comportamiento del contenido estático: carruseles, acordeones, compartir y apertura del formulario. */
export function Interactions() {
  const path = usePathname();
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const el = e.target as HTMLElement; if ((e.key === "Enter" || e.key === " ") && el.matches("[role=button].abrir-widget")) { e.preventDefault(); openLead(); } };
    document.addEventListener("click", onClick); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => {
    const off = [...$$(".carru-text, .carru-home").map(autoSteps), ...$$(".swiper").map(arrows), spy()];
    return () => off.forEach((f) => f());
  }, [path]);
  return null;
}
