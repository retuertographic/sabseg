import type { PageData } from "@/lib/pages";
import { isoDate } from "@/lib/pages";
import { absolute, EMAIL, PHONE, SITE_URL } from "@/lib/site";

const org = {
  "@type": "InsuranceAgency", "@id": `${SITE_URL}/#org`, name: "SABSEG", url: absolute("/es"), telephone: PHONE, email: EMAIL,
  description: "Correduría de seguros especializada con presencia en España, Portugal e Italia.",
  address: { "@type": "PostalAddress", streetAddress: "C. de Hermosilla 28, planta 1", postalCode: "28001", addressLocality: "Madrid", addressCountry: "ES" },
  areaServed: ["ES", "PT", "IT"], sameAs: ["https://www.linkedin.com/company/sabseg-group/"],
};

/** Datos estructurados: organización, migas, servicio, artículo y preguntas frecuentes. */
export function JsonLd({ page }: { page: PageData }) {
  const url = absolute(page.route), image = page.og ? `${SITE_URL}/sabseg/img/${page.og}` : undefined;
  const graph: object[] = [org];
  if (page.route === "/es") graph.push({ "@type": "WebSite", name: "SABSEG", url, inLanguage: "es", publisher: { "@id": org["@id"] } });
  if (page.crumbs.length > 1) graph.push({ "@type": "BreadcrumbList", itemListElement: page.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: i ? c.name : "Inicio", item: absolute(c.href) })) });
  if (page.kind === "producto") graph.push({ "@type": "Service", name: page.h1, description: page.description, url, image, provider: { "@id": org["@id"] }, areaServed: "ES", serviceType: "Correduría de seguros" });
  if (page.kind === "articulo") graph.push({ "@type": page.route.includes("/noticias/") ? "NewsArticle" : "Article", headline: page.h1.slice(0, 110), description: page.description, image, datePublished: isoDate(page.date) ?? undefined, mainEntityOfPage: url, author: { "@id": org["@id"] }, publisher: { "@id": org["@id"] } });
  if (page.faqs.length) graph.push({ "@type": "FAQPage", mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }} />;
}
