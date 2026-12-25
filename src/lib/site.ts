export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
/** URL pública completa, con la ruta base incluida (la da el workflow de Pages). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const PHONE = "+34900060172";
export const PHONE_LABEL = "+34 900 060 172";
export const EMAIL = "info@sabseg.com";
export const EMAIL_RRHH = "personas@sabseg.com";
/** Sin «+» ni espacios, como lo pide wa.me. */
export const WHATSAPP = "34922971723";
export const WHATSAPP_LABEL = "+34 922 971 723";

/** Añade la ruta base a rutas de /public y enlaces <a> que no pasan por next/link. */
export const withBase = (path: string) => (path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path);
export const absolute = (route: string) => `${SITE_URL}${route === "/" ? "/" : `${route.replace(/\/$/, "")}/`}`;
export const whatsappUrl = (message: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
export const mailtoUrl = (to: string, subject: string, body: string) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
