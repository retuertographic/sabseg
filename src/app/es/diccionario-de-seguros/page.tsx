import type { Metadata } from "next";
import Link from "next/link";
import raw from "../../../../content/sabseg/diccionario.json";
import { Footer } from "@/components/sites/sabseg/Footer";
import { LeadModal } from "@/components/sites/sabseg/Forms";
import { Glossary, type Term } from "@/components/sites/sabseg/Glossary";
import { Header } from "@/components/sites/sabseg/Header";
import { MobileBar } from "@/components/sites/sabseg/MobileBar";
import { absolute } from "@/lib/site";

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "y").replace(/[^a-z0-9]+/g, "-");
const terms: Term[] = (raw as Omit<Term, "id">[]).map((x) => ({ ...x, id: slug(x.t) })).sort((a, b) => a.t.localeCompare(b.t, "es"));
const url = absolute("/es/diccionario-de-seguros");
const title = "Diccionario de seguros", description = `${terms.length} términos de seguros explicados en palabras sencillas: franquicia, tomador, caución, infraseguro y muchos más.`;

export const metadata: Metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: "SABSEG", locale: "es_ES", type: "website" } };

export default function GlossaryPage() {
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "DefinedTermSet", "@id": `${url}#set`, name: title, description, url, inLanguage: "es", hasDefinedTerm: terms.map((x) => ({ "@type": "DefinedTerm", name: x.t, description: x.d, url: `${url}#${x.id}` })) },
    { "@type": "BreadcrumbList", itemListElement: [["Inicio", "/es"], ["Actualidad", "/es/actualidad"], [title, "/es/diccionario-de-seguros"]].map(([name, r], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(r) })) },
  ] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Header variant="fondo-beige300 se-oculta" />
      <main id="contenido" className="diccionario">
        <div className="dic-sup fondo-beige300"><div className="container">
          <nav aria-label="breadcrumb" className="dic-migas"><Link href="/es" prefetch={false}>Home</Link> / <Link href="/es/actualidad" prefetch={false}>Actualidad</Link> / <span aria-current="page">{title}</span></nav>
          <h1>{title}</h1>
          <p>Los términos que aparecen en tu póliza, explicados en palabras sencillas.</p>
        </div></div>
        <div className="container dic-cuerpo">
          <Glossary terms={terms} />
          <p className="dic-nota">Las definiciones son orientativas. Lo que vale en cada caso es lo que diga tu póliza.</p>
          <button type="button" className="con-flecha abrir-widget">Resolver una duda con un especialista</button>
        </div>
      </main>
      <Footer />
      <LeadModal kind="lead" title="Contacta con nuestros especialistas" />
      <MobileBar />
    </>
  );
}
