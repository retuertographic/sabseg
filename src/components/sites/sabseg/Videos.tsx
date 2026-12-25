"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/site";

const v = (f: string) => withBase(`/sabseg/video/${f}`);

/** Vídeo de fondo: el póster se pinta al momento y el vídeo se descarga después de cargar la página. */
export function BgVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    let timer = 0;
    const start = () => { timer = window.setTimeout(() => { el.src = v(innerWidth < 768 ? "hero-m.mp4" : "hero.mp4"); el.play().then(() => { el.style.opacity = "1"; }).catch(() => {}); }, 300); };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", start); };
  }, []);
  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet={v("hero-m.webp")} width={540} height={959} />
        { }
        <img className="poster" src={v("hero-1280.webp")} srcSet={`${v("hero-640.webp")} 640w, ${v("hero-1280.webp")} 1280w`} sizes="100vw" alt="" width={1280} height={720} fetchPriority="high" />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} style={{ opacity: 0, transition: "opacity .6s" }} />
    </>
  );
}

export function CorporateVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <>
      <video ref={ref} poster={v("corporativo-1280.webp")} src={v("corporativo.mp4")} preload="none" playsInline controls={started} aria-label="Vídeo corporativo de SABSEG" />
      {!started && (
        <button type="button" className="play-corp" aria-label="Reproducir el vídeo corporativo" onClick={() => { setStarted(true); void ref.current?.play(); }}>
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" aria-hidden="true"><path d="M14 8L50 30L14 52Z" stroke="#fff" strokeWidth="4" strokeLinejoin="round" /></svg>
        </button>
      )}
    </>
  );
}
