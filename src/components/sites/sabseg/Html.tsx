import Link from "next/link";
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import { Pic } from "./Pic";
import { BgVideo, CorporateVideo } from "./Videos";
import { ContactForm } from "./Forms";
import { InsuranceFinder } from "./InsuranceFinder";
import { Offices } from "./Offices";
import { Toc, TocMobile, type TocEntry } from "./Toc";
import { withBase } from "@/lib/site";

const kids = (el: Element) => el.children as DOMNode[];

/** Convierte el contenido limpio del CMS en React: enlaces internos, imágenes con srcset y zonas interactivas. */
const build = (toc: TocEntry[]): HTMLReactParserOptions => { const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element)) return undefined;
    const a = node.attribs;
    switch (node.name) {
      case "img":
        if (a["data-img"]) return <Pic file={a["data-img"]} alt={a.alt ?? ""} sizes={a.sizes} width={Number(a.width) || undefined} height={Number(a.height) || undefined} className={a.class} eager={a["data-eager"] === "1"} />;
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={withBase((a.src ?? "").replace("/img/", "/sabseg/"))} alt={a.alt ?? ""} className={a.class} loading="lazy" width={14} height={14} />;
      case "a": {
        const { href, class: className, "data-current": current } = a;
        if (!href?.startsWith("/")) return undefined;
        return <Link href={href} prefetch={false} className={className} aria-current={current ? "page" : undefined}>{domToReact(kids(node), options)}</Link>;
      }
      case "x-bg-video": return <BgVideo />;
      case "x-video": return <CorporateVideo />;
      case "x-contact-form": return <ContactForm />;
      case "x-seguros": return <InsuranceFinder />;
      case "x-offices": return <Offices />;
      case "main": return <div className={a.class}>{domToReact(kids(node), options)}</div>;
      case "div":
        if (a.class?.split(" ").includes("swiper")) return <div className={a.class} role="group" aria-label="Carrusel, desplázate para ver más" tabIndex={0}>{domToReact(kids(node), options)}</div>;
        if (toc.length && a.class === "blog-sup") return <div className="blog-sup"><Toc toc={toc} /></div>;
        if (toc.length && a.class === "descri-imagen") return <><div className="descri-imagen">{domToReact(kids(node), options)}</div><TocMobile toc={toc} /></>;
        return undefined;
      case "table": return <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}><table {...attributesToProps(a)}>{domToReact(kids(node), options)}</table></div>;
      default: return undefined;
    }
  },
}; return options; };

export function Html({ html, toc }: { html: string; toc: TocEntry[] }) {
  return <>{parse(html, build(toc))}</>;
}
