"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import site from "../../../../content/sabseg/site.json";
import { withBase } from "@/lib/site";
import { Icon } from "./icons";

interface Item { text: string; href: string }
type Panel = "Espe" | "Sect" | "News" | "Nosotros" | "Busc";
interface SearchItem { t: string; h: string; k: string }

const PANELS: { id: Exclude<Panel, "Busc">; label: string; all: Item; cols: Item[][] }[] = [
  { id: "Espe", label: "Especialidades", all: { text: "Ver todas las especialidades", href: "/es/especialidades" }, cols: site.especialidades },
  { id: "Sect", label: "Sectores", all: { text: "Ver todos los sectores", href: "/es/sectores" }, cols: site.sectores },
  { id: "News", label: "Actualidad", all: { text: "Ver más sobre actualidad", href: "/es/actualidad" }, cols: site.actualidad.map((c) => [...c, { text: "Diccionario de seguros", href: "/es/diccionario-de-seguros" }]) },
  { id: "Nosotros", label: "Sobre nosotros", all: { text: "Ver más sobre nosotros", href: "/es/nosotros" }, cols: site.nosotros },
];
const DIRECT: Item[] = [{ text: "Especialidades", href: "/es/especialidades" }, { text: "Sectores", href: "/es/sectores" }, { text: "Seguros", href: "/es/seguros" }, { text: "Sobre nosotros", href: "/es/nosotros" }];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Header({ variant }: { variant: string }) {
  const path = usePathname();
  return <HeaderBar key={path} variant={variant} />;
}

function HeaderBar({ variant }: { variant: string }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [mobile, setMobile] = useState(false);
  const [offset, setOffset] = useState(0);
  const [scroll, setScroll] = useState({ move: false, hidden: false });
  const [data, setData] = useState<SearchItem[] | null>(null);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLElement>(null);
  const hides = variant.includes("se-oculta");

  useEffect(() => {
    let prev = scrollY;
    const f = () => { const y = scrollY; setScroll((s) => { const n = { move: y > 40, hidden: hides && y > 200 && y > prev }; return n.move === s.move && n.hidden === s.hidden ? s : n; }); prev = y; };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [hides]);
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { setPanel(null); setMobile(false); } };
    const out = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setPanel(null); };
    addEventListener("keydown", key); document.addEventListener("click", out);
    return () => { removeEventListener("keydown", key); document.removeEventListener("click", out); };
  }, []);
  useEffect(() => { document.documentElement.style.overflow = mobile ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [mobile]);

  const isDesktop = () => matchMedia("(min-width: 992px)").matches;
  const show = (id: Panel, el: HTMLElement) => { setOffset(el.getBoundingClientRect().left); setPanel(id); if (id === "Busc") openSearch(); };
  const openSearch = () => {
    setTimeout(() => input.current?.focus(), 80);
    if (!data) void fetch(withBase("/sabseg/buscador.json")).then((r) => r.json() as Promise<SearchItem[]>).then(setData).catch(() => setData([]));
  };
  const trigger = (id: Panel) => ({
    role: "button", tabIndex: 0, "aria-expanded": panel === id, "aria-controls": `submenu${id}`,
    onClick: (e: React.MouseEvent<HTMLElement>) => { const el = e.currentTarget; if (panel === id && !isDesktop()) setPanel(null); else show(id, el); },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (panel === id) setPanel(null); else show(id, e.currentTarget); } },
  });
  const words = norm(q).split(/\s+/).filter(Boolean);
  const results = words.length && data ? data.filter((d) => { const t = norm(`${d.t} ${d.k}`); return words.every((w) => t.includes(w)); }).slice(0, 12) : [];

  const state = [scroll.move && "move", scroll.hidden && !panel && "oculto"].filter(Boolean).join(" ");
  const li = (i: Item) => (
    <li key={i.href + i.text}><Icon name="arrow" w={8} h={9} /><Link href={i.href} prefetch={false}>{i.text}</Link></li>
  );
  return (
    <>
      <div role="navigation" aria-label="Barra móvil" className={`barra-responsive ${variant} ${state}`}>
        <div className="logo-res"><div className="logo"><Link href="/es" prefetch={false} aria-label="SABSEG, inicio"><Icon name="logo" /></Link></div></div>
        <button type="button" className="menu-btn" aria-label="Abrir menú" aria-expanded={mobile} onClick={() => setMobile(true)}><Icon name="menu" w={20} h={14} /></button>
      </div>
      <header ref={root} className={`${variant} ${state}${panel ? " abierto fondo-blanco" : ""}${mobile ? " openMenu" : ""}`} onMouseLeave={() => { if (isDesktop() && panel !== "Busc") setPanel(null); }}
        onMouseOver={(e) => { if (e.target === e.currentTarget && isDesktop() && panel !== "Busc") setPanel(null); }}
        onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}>
        <div className="container">
          <div className="row">
            <div className="logo"><Link href="/es" prefetch={false} aria-label="SABSEG, inicio"><Icon name="logo" /></Link></div>
            <nav className="menu-izq" aria-label="Principal">
              <ul>
                {PANELS.slice(0, 3).map((p) => (
                  <li key={p.id}><span id={`menu${p.id}`} {...trigger(p.id)} onMouseEnter={(e) => { if (isDesktop()) show(p.id, e.currentTarget); }}>{p.label} <Icon name="chevron" w={10} h={7} /></span></li>
                ))}
                <li><Link href="/es/oficinas" prefetch={false} onMouseEnter={() => { if (isDesktop()) setPanel(null); }}>Nuestra red</Link></li>
                <li><span id="menuNosotros" {...trigger("Nosotros")} onMouseEnter={(e) => { if (isDesktop()) show("Nosotros", e.currentTarget); }}>Sobre nosotros <Icon name="chevron" w={10} h={7} /></span></li>
              </ul>
            </nav>
            <div className="menu-der">
              <ul>
                <li>
                  <span id="buscarGen" {...trigger("Busc")} aria-label="Buscar"><i>Buscar</i>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={withBase("/sabseg/lupa.svg")} alt="" loading="lazy" width={20} height={20} /></span>
                </li>
                <li><Link href="/es/contacto" prefetch={false}>Contacto</Link></li>
              </ul>
            </div>
            <button type="button" className="cerrar-mobile" aria-label="Cerrar menú" onClick={() => { setMobile(false); setPanel(null); }}><Icon name="close" w={14} h={14} /></button>
          </div>
        </div>
        <div className={`menu-content${panel ? " show" : ""}`} id="submenuProd" inert={!panel}>
          {PANELS.map((p) => (
            <div key={p.id} className={`container${panel === p.id ? " show" : ""}`} id={`submenu${p.id}`} inert={panel !== p.id} style={{ "--menu-offset": `${offset}px` } as CSSProperties}>
              <div className="tit-col"><Link href={p.all.href} prefetch={false}>{p.all.text}</Link></div>
              <button type="button" className="tit-col mobi" id={`volverde${p.id}`} onClick={() => setPanel(null)}><Icon name="back" w={8} h={13} /> {p.label}</button>
              <div className="row">{p.cols.map((c, k) => <div className="col" key={k}><ul>{c.map(li)}</ul></div>)}</div>
            </div>
          ))}
          <div className={`container${panel === "Busc" ? " show" : ""}`} id="submenuBusc" inert={panel !== "Busc"}>
            <div className="menu-content-buscar">
              <div className="menu-content-buscar-input">
                <Icon name="search" w={20} h={20} fill="currentColor" />
                <button type="button" className="volver-busca" aria-label="Volver" onClick={() => setPanel(null)}><Icon name="backDark" w={8} h={12} /></button>
                <form role="search" onSubmit={(e) => { e.preventDefault(); if (results[0]) location.href = withBase(`${results[0].h}/`); }}>
                  <input ref={input} type="text" aria-label="Buscar seguros y contenidos" placeholder="Busca por tipo de seguro..." value={q} onChange={(e) => setQ(e.target.value)} />
                </form>
                <button type="button" className={`borrar${q ? " seve" : ""}`} aria-label="Borrar búsqueda" onClick={() => { setQ(""); input.current?.focus(); }}><Icon name="clear" w={20} h={20} /></button>
              </div>
              <div className="resu-bloques" aria-live="polite">
                <div className="resu-bloque">
                  <div className="tit-col">{words.length && data ? (results.length ? "Resultados" : `No hay resultados para «${q}»`) : "Enlaces directos"}</div>
                  <ul className="compacto">{(results.length ? results.map((r) => ({ text: r.t, href: r.h })) : DIRECT).map(li)}</ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
