import Link from "next/link";
import { withBase } from "@/lib/site";

/** Redirección para la exportación estática (no hay servidor que devuelva un 301). */
export function Redirect({ to }: { to: string }) {
  const url = withBase(`${to}/`);
  return (
    <main id="contenido" className="redireccion">
      <meta httpEquiv="refresh" content={`0;url=${url}`} />
      <h1>SABSEG</h1>
      <p><Link href={to}>Continuar</Link></p>
    </main>
  );
}
