"use client";

import { useState } from "react";
import Link from "next/link";

export interface Term { id: string; t: string; d: string; h?: string; l?: string }
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Glossary({ terms }: { terms: Term[] }) {
  const [q, setQ] = useState("");
  const w = norm(q).trim();
  const list = terms.filter((x) => !w || norm(x.t).includes(w) || (w.length > 3 && norm(x.d).includes(w)));
  const letters = [...new Set(terms.map((x) => norm(x.t)[0].toUpperCase()))];
  const active = new Set(list.map((x) => norm(x.t)[0].toUpperCase()));
  return (
    <>
      <div className="dic-barra">
        <label><span>Buscar un término</span><input type="search" value={q} placeholder="Ej.: franquicia, tomador, caución…" onChange={(e) => setQ(e.target.value)} /></label>
        <nav aria-label="Letras" className="dic-letras">{letters.map((l) => active.has(l) ? <a key={l} href={`#letra-${l}`}>{l}</a> : <span key={l} aria-hidden="true">{l}</span>)}</nav>
      </div>
      <p className="bs-total" role="status">{list.length === 1 ? "1 término" : `${list.length} términos`}</p>
      {!list.length && <p className="bs-vacio">No tenemos «{q}» todavía. <Link href="/es/contacto" prefetch={false}>Pregúntanos</Link> y te lo explicamos.</p>}
      {letters.filter((l) => active.has(l)).map((l) => (
        <section key={l} id={`letra-${l}`} className="dic-grupo" aria-label={`Letra ${l}`}>
          <h2>{l}</h2>
          <dl>{list.filter((x) => norm(x.t)[0].toUpperCase() === l).map((x) => (
            <div key={x.id} id={x.id}><dt>{x.t}</dt><dd><p>{x.d}</p>{x.h && <Link className="con-flecha" href={x.h} prefetch={false}>{x.l}</Link>}</dd></div>
          ))}</dl>
        </section>
      ))}
    </>
  );
}
