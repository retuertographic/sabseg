import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/sites/sabseg/Footer";
import { Header } from "@/components/sites/sabseg/Header";
import { MobileBar } from "@/components/sites/sabseg/MobileBar";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header variant="fondo-blanco noes-fijo" />
      <main id="contenido" className="no-encontrada"><div className="container">
        <h1>No encontramos esta página</h1>
        <p>Puede que la dirección haya cambiado. Estos enlaces te llevan a lo más buscado:</p>
        <ul>
          <li><Link className="con-flecha" href="/es/seguros" prefetch={false}>Todos los seguros</Link></li>
          <li><Link className="con-flecha" href="/es/oficinas" prefetch={false}>Nuestra red de oficinas</Link></li>
          <li><Link className="con-flecha" href="/es/contacto" prefetch={false}>Contacto</Link></li>
        </ul>
      </div></main>
      <Footer />
      <MobileBar />
    </>
  );
}
