"use client";

import { useMemo, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import offices from "../../../../content/sabseg/offices.json";
import { Icon } from "./icons";

export interface Office { t: string; a: string; lat: number; lon: number; c: string }
const ALL = offices as Office[];
const COUNTRIES = [["es", "España"], ["pt", "Portugal"], ["it", "Italia"]] as const;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const OfficeMap = dynamic(() => import("./OfficeMap"), { ssr: false, loading: () => null });

/** Capitales de provincia sin oficina o con otro nombre: permiten ordenar por cercanía sin llamar a ningún servicio externo. */
const PLACES: Record<string, [number, number]> = {
  valencia: [39.47, -0.38], alicante: [38.35, -0.48], castellon: [39.99, -0.04], murcia: [37.99, -1.13], cartagena: [37.6, -0.99], almeria: [36.84, -2.46], granada: [37.18, -3.6], jaen: [37.77, -3.79], cordoba: [37.89, -4.78], huelva: [37.26, -6.95], cadiz: [36.53, -6.29], badajoz: [38.88, -6.97], caceres: [39.48, -6.37], toledo: [39.86, -4.03], "ciudad real": [38.99, -3.93], albacete: [38.99, -1.86], cuenca: [40.07, -2.14], guadalajara: [40.63, -3.16], segovia: [40.95, -4.12], avila: [40.66, -4.7], salamanca: [40.97, -5.66], zamora: [41.5, -5.75], leon: [42.6, -5.57], palencia: [42.01, -4.53], soria: [41.76, -2.46], logrono: [42.47, -2.45], "la rioja": [42.47, -2.45], pamplona: [42.81, -1.64], santander: [43.46, -3.81], cantabria: [43.46, -3.81], oviedo: [43.36, -5.85], asturias: [43.36, -5.85], lugo: [43.01, -7.56], ourense: [42.34, -7.86], pontevedra: [42.43, -8.64], santiago: [42.88, -8.54], huesca: [42.14, -0.41], teruel: [40.34, -1.11], tarragona: [41.12, 1.25], girona: [41.98, 2.82], gerona: [41.98, 2.82], palma: [39.57, 2.65], mallorca: [39.57, 2.65], baleares: [39.57, 2.65], tenerife: [28.46, -16.25], "santa cruz de tenerife": [28.46, -16.25], "las palmas": [28.12, -15.43], "gran canaria": [28.12, -15.43], ceuta: [35.89, -5.32], melilla: [35.29, -2.94],
};
/** Dos primeras cifras del código postal → provincia. */
const CP: Record<string, string> = { "01": "vitoria", "02": "albacete", "03": "alicante", "04": "almeria", "05": "avila", "06": "badajoz", "07": "palma", "08": "barcelona", "09": "burgos", "10": "caceres", "11": "cadiz", "12": "castellon", "13": "ciudad real", "14": "cordoba", "15": "a coruna", "16": "cuenca", "17": "girona", "18": "granada", "19": "guadalajara", "20": "san sebastian", "21": "huelva", "22": "huesca", "23": "jaen", "24": "leon", "25": "lleida", "26": "logrono", "27": "lugo", "28": "madrid", "29": "malaga", "30": "murcia", "31": "pamplona", "32": "ourense", "33": "oviedo", "34": "palencia", "35": "las palmas", "36": "pontevedra", "37": "salamanca", "38": "tenerife", "39": "santander", "40": "segovia", "41": "sevilla", "42": "soria", "43": "tarragona", "44": "teruel", "45": "toledo", "46": "valencia", "47": "valladolid", "48": "bilbao", "49": "zamora", "50": "zaragoza", "51": "ceuta", "52": "melilla" };

function km(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function locate(text: string): [number, number] | null {
  const q = norm(text), byCp = /^\d{5}$/.test(q) ? CP[q.slice(0, 2)] : null, name = byCp ?? q;
  const office = ALL.find((o) => norm(o.t) === name) ?? ALL.find((o) => name.length > 2 && norm(o.t).startsWith(name));
  if (office) return [office.lat, office.lon];
  const key = PLACES[name] ? name : Object.keys(PLACES).find((k) => name.length > 2 && k.startsWith(name));
  return key ? PLACES[key] : null;
}

function Address({ text }: { text: string }) {
  return <p style={{ whiteSpace: "pre-line" }}>{text.split(/((?:www\.)[^\s]+|Tel\.?\s*\+?[\d\s]+\d)/).map((p, i) => /^www\./.test(p) ? <a key={i} href={`https://${p}`} target="_blank" rel="noopener noreferrer">{p}</a> : /^Tel/.test(p) ? <a key={i} href={`tel:${p.replace(/[^\d+]/g, "")}`}>{p}</a> : p)}</p>;
}

export function Offices() {
  const [country, setCountry] = useState<string>("es");
  const [q, setQ] = useState("");
  const [near, setNear] = useState<{ label: string; at: [number, number] } | null>(null);
  const [miss, setMiss] = useState("");
  const [asking, setAsking] = useState(false);
  const rows = useMemo(() => near
    ? ALL.map((o) => ({ o, d: km(near.at, [o.lat, o.lon]) as number | null })).sort((a, b) => (a.d ?? 0) - (b.d ?? 0)).slice(0, 3)
    : ALL.filter((o) => o.c === country).map((o) => ({ o, d: null })), [near, country]);
  const list = useMemo(() => rows.map((x) => x.o), [rows]);
  const locateMe = () => {
    if (!navigator.geolocation) { setMiss("Tu navegador no permite usar la ubicación. Escribe tu ciudad o código postal."); return; }
    setAsking(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setAsking(false); setMiss(""); setNear({ label: "tu ubicación", at: [p.coords.latitude, p.coords.longitude] }); },
      () => { setAsking(false); setMiss("No hemos podido usar tu ubicación. Escribe tu ciudad o código postal."); }, { timeout: 10000, maximumAge: 600000 });
  };
  const search = (e: FormEvent) => { e.preventDefault(); if (!q.trim()) return; const at = locate(q); setNear(at ? { label: q.trim(), at } : null); setMiss(at ? "" : `No encontramos «${q.trim()}». Prueba con la capital de provincia o el código postal.`); };
  const reset = () => { setNear(null); setQ(""); setMiss(""); };
  return (
    <>
      <section className="ofi-sup fondo-beige300"><div className="container">
        <h1>Nuestra red</h1>
        {near ? (
          <div className="resu"><p>Oficinas cerca de <span>{near.label}</span></p><div className="mostrar"><button type="button" className="con-flecha" onClick={reset}>Mostrar todas las oficinas</button></div></div>
        ) : (
          <form className="busca-ofi" role="search" onSubmit={search}>
            <div className="ico1"><Icon name="pin" w={24} h={24} /></div>
            <input type="text" aria-label="Buscar por ciudad, provincia o código postal" placeholder="Buscar por ciudad, provincia o CP" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" aria-label="Buscar"><Icon name="go" w={24} h={24} /></button>
          </form>
        )}
        {!near && <button type="button" className="mi-ubicacion" onClick={locateMe} disabled={asking}><Icon name="pin" w={20} h={20} />{asking ? "Buscando…" : "Usar mi ubicación"}</button>}
        <p role="status" className="busca-aviso">{miss}</p>
      </div></section>
      <section className="mapa-tabs"><div className="container"><ul role="tablist" aria-label="País">
        {COUNTRIES.map(([id, name]) => <li key={id} role="tab" tabIndex={0} aria-selected={country === id} className={country === id ? "active" : ""} onClick={() => { setCountry(id); reset(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setCountry(id); reset(); } }}>{name}</li>)}
      </ul></div></section>
      <section className="ofi-mid" aria-label="Mapa de oficinas"><div className="map-container"><OfficeMap offices={list} view={country} fit={!!near} />{country === "es" && !near && <div className="floating-map"><OfficeMap offices={ALL} view="canarias" fit={false} small /></div>}</div></section>
      <section className="ofi-inf fondo-beige100"><div className="ofi-group"><div className="container">
        <div className="ofi-tit"><div className="ico"><svg width="24" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22.500C6.800 18 4 14 4 10a8 8 0 0 1 16 0c0 4-2.800 8-8 12.500Z" fill="#2E5C82" /></svg></div><h2>{near ? "Las 3 oficinas más cercanas" : "Oficinas Sabseg"}</h2></div>
        <div className="ofi-list">{rows.map(({ o, d }, i) => (
          <div className="ofi-item" key={`${o.t}-${i}`}><h3>{o.t}{d !== null && <span className="distancia">{d < 10 ? d.toFixed(1).replace(".", ",") : Math.round(d)} km</span>}</h3><div className="dir"><Address text={o.a} /></div>
            <a className="ruta" href={`https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}`} target="_blank" rel="noopener noreferrer" aria-label={`Cómo llegar a la oficina de ${o.t}`}>Cómo llegar</a></div>
        ))}</div>
        <p className="ofi-ayuda">¿No encuentras tu oficina? <Link href="/es/contacto" prefetch={false}>Escríbenos</Link>.</p>
      </div></div></section>
    </>
  );
}
