"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import data from "../../../../content/sabseg/catalogo.json";

const FAMILIES = Object.entries(data.familias), SECTORS = Object.entries(data.sectores);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const PAGE = 12;

/** Buscador de los 105 seguros. Los filtros quedan en la dirección (#familia=…) para poder compartirlos. */
export function InsuranceFinder() {
  const [q, setQ] = useState("");
  const [family, setFamily] = useState("");
  const [sector, setSector] = useState("");
  const [max, setMax] = useState(PAGE);

  useEffect(() => {
    const read = () => { const p = new URLSearchParams(location.hash.slice(1)); const f = p.get("familia") ?? "", s = p.get("sector") ?? ""; setFamily(FAMILIES.some(([k]) => k === f) ? f : ""); setSector(SECTORS.some(([k]) => k === s) ? s : ""); };
    read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read);
  }, []);
  const pick = (f: string, s: string) => {
    setFamily(f); setSector(s); setMax(PAGE);
    const p = new URLSearchParams(); if (f) p.set("familia", f); if (s) p.set("sector", s);
    history.replaceState(null, "", p.size ? `#${p}` : location.pathname);
  };
  const base = useMemo(() => { const w = norm(q).split(/\s+/).filter(Boolean); return data.seguros.filter((x) => { const t = norm(`${x.t} ${x.d}`); return w.every((k) => t.includes(k)) && (!sector || x.s.includes(sector)); }); }, [q, sector]);
  const shown = new Map(base.filter((x) => !family || x.f.includes(family)).map((x, i) => [x.r, i]));
  const filtered = !!(q || family || sector);

  return (
    <div className="buscador-seguros">
      <div className="bs-campos">
        <label className="bs-texto"><span>Busca tu seguro</span><input type="search" value={q} placeholder="Ej.: alquiler, drones, obra pública…" onChange={(e) => { setQ(e.target.value); setMax(PAGE); }} /></label>
        <label className="bs-sector"><span>Sector</span><select value={sector} onChange={(e) => pick(family, e.target.value)}><option value="">Todos los sectores</option>{SECTORS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      </div>
      <div className="bs-chips" role="group" aria-label="Filtrar por especialidad">
        {[["", "Todos"], ...FAMILIES].map(([k, n]) => { const c = k ? base.filter((x) => x.f.includes(k)).length : base.length; return <button key={k} type="button" aria-pressed={family === k} disabled={!c && family !== k} onClick={() => pick(k, sector)}>{n} <small>{c}</small></button>; })}
      </div>
      <p className="bs-total" role="status">{shown.size === 1 ? "1 seguro" : `${shown.size} seguros`}{filtered && <button type="button" onClick={() => { setQ(""); pick("", ""); }}>Quitar filtros</button>}</p>
      {!shown.size && <p className="bs-vacio">No hay ningún seguro con esos filtros. Prueba con otra palabra o <Link href="/es/contacto" prefetch={false}>cuéntanos qué necesitas</Link>.</p>}
      <div className="produ-sec-lista">
        {data.seguros.map((x) => { const i = shown.get(x.r); return (
          <Link key={x.r} href={x.r} prefetch={false} hidden={i === undefined || i >= max} style={{ order: i }}>
            <div className="produ-sec-item"><div className="txt"><h2 className="subtitu-gen-2">{x.t}</h2><p>{x.d}</p></div></div>
          </Link>
        ); })}
      </div>
      {shown.size > max && <button type="button" className="bs-mas" onClick={() => setMax(max + 24)}>Mostrar más ({shown.size - max})</button>}
    </div>
  );
}
