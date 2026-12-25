import Link from "next/link";
import { PHONE, whatsappUrl } from "@/lib/site";

/** Barra fija en el móvil: llamar, WhatsApp y oficinas, siempre a un toque. */
export function MobileBar({ product }: { product?: string }) {
  const text = product ? `Hola SABSEG, quiero más información sobre: ${product}.` : "Hola SABSEG, quiero más información sobre vuestros seguros.";
  return (
    <nav className="barra-movil" aria-label="Contacto rápido">
      <a href={`tel:${PHONE}`}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z" /></svg>Llamar</a>
      <a className="principal" href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19z" /><path fill="currentColor" d="M9 8.200c.3-.5 1-.5 1.200 0l.6 1.300-.6.9c.5 1.100 1.400 2 2.500 2.500l.9-.7 1.400.7c.5.300.5.900 0 1.300-1 1-2.500.8-4.200-.4C8.900 12.300 7.900 9.900 9 8.200z" /></svg>WhatsApp</a>
      <Link href="/es/oficinas" prefetch={false}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" d="M12 21.500C7.500 17.500 5 14 5 10.200a7 7 0 0 1 14 0c0 3.800-2.500 7.300-7 11.300z" /><circle cx="12" cy="10" r="2.300" fill="currentColor" /></svg>Oficinas</Link>
    </nav>
  );
}
