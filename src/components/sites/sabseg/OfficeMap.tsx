"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Office } from "./Offices";

const VIEW: Record<string, { c: [number, number]; z: number }> = { es: { c: [39.6, -4.2], z: 6 }, pt: { c: [39.6, -8.1], z: 7 }, it: { c: [44.4, 9.8], z: 6 }, canarias: { c: [28.35, -15.8], z: 6 } };
const PIN = '<svg viewBox="0 0 24 24" width="36" height="38" aria-hidden="true"><path d="M12 22.5C6.8 18 4 14 4 10a8 8 0 0 1 16 0c0 4-2.800 8-8 12.500Z" fill="#2E5C82" stroke="#fff" stroke-width="1.200"/></svg>';

/** Mapa de OpenStreetMap: Leaflet y las teselas solo se descargan cuando el mapa se acerca a la pantalla. */
export default function OfficeMap({ offices, view, fit, small }: { offices: Office[]; view: string; fit: boolean; small?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || map.current) return;
      io.disconnect();
      const L = await import("leaflet");
      if (dead || !box.current) return;
      const m = L.map(box.current, { scrollWheelZoom: false, zoomControl: false, attributionControl: !small });
      if (!small) L.control.zoom({ position: "topright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
      layer.current = L.layerGroup().addTo(m); map.current = m; setReady(true);
    }, { rootMargin: "100px" });
    if (box.current) io.observe(box.current);
    return () => { dead = true; io.disconnect(); map.current?.remove(); map.current = null; setReady(false); };
  }, [small]);

  useEffect(() => {
    const m = map.current; if (!ready || !m) return;
    void import("leaflet").then((L) => {
      layer.current?.clearLayers();
      for (const o of offices) {
        const el = document.createElement("div"); const h = document.createElement("strong"); h.textContent = o.t; const p = document.createElement("p"); p.textContent = o.a; el.append(h, p);
        L.marker([o.lat, o.lon], { title: o.t, alt: `Oficina de ${o.t}`, icon: L.divIcon({ className: "pin-ofi", html: PIN, iconSize: [36, 38], iconAnchor: [18, 36], popupAnchor: [0, -32] }) }).bindPopup(el).addTo(layer.current!);
      }
      if (fit) m.fitBounds(L.latLngBounds(offices.map((o) => [o.lat, o.lon] as [number, number])), { padding: [60, 60], maxZoom: 10 });
      else m.setView(VIEW[view].c, VIEW[view].z - (innerWidth < 768 ? 1 : 0));
    });
  }, [ready, offices, view, fit]);

  return <div ref={box} className="mapa-osm" />;
}
