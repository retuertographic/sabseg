import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/sites/sabseg/Footer";
import { LeadModal } from "@/components/sites/sabseg/Forms";
import { Header } from "@/components/sites/sabseg/Header";
import { Html } from "@/components/sites/sabseg/Html";
import { JsonLd } from "@/components/sites/sabseg/JsonLd";
import { Redirect } from "@/components/sites/sabseg/Redirect";
import { MobileBar } from "@/components/sites/sabseg/MobileBar";
import { ALIASES, allPages, getPage, isoDate } from "@/lib/pages";
import { absolute, SITE_URL } from "@/lib/site";

interface Props { params: Promise<{ slug?: string[] }> }
const routeOf = (slug?: string[]) => ["/es", ...(slug ?? [])].join("/");

export const dynamicParams = false;
export function generateStaticParams() {
  return [...allPages.map((p) => p.route), ...Object.keys(ALIASES)].map((r) => ({ slug: r.split("/").slice(2) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = routeOf((await params).slug);
  if (ALIASES[route]) return { title: "Redirección", robots: { index: false, follow: true }, alternates: { canonical: absolute(ALIASES[route]) } };
  const page = getPage(route);
  if (!page) return {};
  const url = absolute(route), date = isoDate(page.date);
  const images = page.og ? [{ url: `${SITE_URL}/sabseg/img/${page.og}` }] : undefined;
  const title = route === "/es" ? { absolute: `${page.title} | Sabseg` } : page.title;
  return {
    title, description: page.description, alternates: { canonical: url },
    openGraph: { title: page.title, description: page.description, url, siteName: "SABSEG", locale: "es_ES", images, ...(page.kind === "articulo" ? { type: "article", publishedTime: date ?? undefined } : { type: "website" }) },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images },
  };
}

export default async function Page({ params }: Props) {
  const route = routeOf((await params).slug);
  if (ALIASES[route]) return <Redirect to={ALIASES[route]} />;
  const page = getPage(route);
  if (!page) notFound();
  const product = page.kind === "producto" ? page.h1 : undefined;
  return (
    <>
      <JsonLd page={page} />
      <Header variant={page.headerClass} />
      <main id="contenido"><Html html={page.html} toc={page.toc} /></main>
      <Footer />
      <LeadModal kind={page.modal.kind} title={page.modal.title} product={product} />
      <MobileBar product={product} />
    </>
  );
}
