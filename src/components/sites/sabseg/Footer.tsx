import Link from "next/link";
import type { ReactNode } from "react";
import { PHONE, PHONE_LABEL, WHATSAPP_LABEL, whatsappUrl } from "@/lib/site";
import { Icon } from "./icons";

const About = () => (
  <p><strong>Correduría líder en Iberia</strong><br />Con una sólida presencia en España, Portugal e Italia, trabajamos para seguir creciendo y sumar a nuestro grupo corredurías de referencia en el sector. Nuestro compromiso es ofrecer un servicio de excelencia basado en equipos especializados y el mejor talento para construir juntos el futuro.</p>
);
const L = ({ href, children }: { href: string; children: ReactNode }) => <li><Link href={href} prefetch={false}>{children}</Link></li>;
const Contact = () => (
  <ul>
    <L href="/es/contacto">Correo electrónico</L>
    <li><a href={`tel:${PHONE}`}>{PHONE_LABEL}</a></li>
    <li><a href={whatsappUrl("Hola SABSEG, quiero más información sobre vuestros seguros.")} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP_LABEL}</a></li>
    <li><p><strong>Madrid</strong><br />C. de Hermosilla 28, planta 1<br />28001 Madrid</p><p><strong>Barcelona</strong><br />Travessera de Gràcia, 11, pl. 7<br />08021 Barcelona</p></li>
  </ul>
);
const Group = () => (
  <ul><L href="/es/especialidades">Especialidades</L><L href="/es/sectores">Sectores</L><L href="/es/seguros">Seguros</L><L href="/es/nosotros">Sobre nosotros</L><L href="/es/actualidad/blog">Blog</L></ul>
);
const Media = () => (
  <ul><li><a href="https://www.linkedin.com/company/sabseg-group/" rel="noopener noreferrer" target="_blank">Linkedin</a></li><L href="/es/actualidad/noticias">Noticias</L><L href="/es/actualidad/eventos">Eventos</L><L href="/es/diccionario-de-seguros">Diccionario</L></ul>
);
const Acc = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <details className="accordion-item" open={open}><summary className="accordion-header"><span>{title}</span><span className="arrow"><Icon name="up" w={12} h={8} /></span></summary><div className="accordion-content accordion-open">{children}</div></details>
);

export function Footer() {
  return (
    <footer>
      <div className="footer-top"><div className="container"><div className="row">
        <div className="col"><div className="logo"><Link href="/es" prefetch={false} aria-label="SABSEG, inicio"><Icon name="logo" /></Link></div><div><About /></div></div>
        <div className="col"><div className="row">
          <div className="col footer-columns"><h2 className="tit-col">Contacto</h2><Contact /></div>
          <div className="col footer-columns"><h2 className="tit-col">Sabseg Group</h2><Group /></div>
          <div className="col footer-columns"><h2 className="tit-col">Media</h2><Media /></div>
          <div className="col footer-accordion">
            <Acc title="Quiénes somos"><About /></Acc><Acc title="Sabseg Group"><Group /></Acc><Acc title="Media"><Media /></Acc><Acc title="Contacto" open><Contact /></Acc>
          </div>
        </div></div>
      </div></div></div>
      <div className="footer-bottom"><div className="container"><div className="row">
        <div className="col">© {new Date().getFullYear()} Sabseg. Todos los derechos reservados</div>
        <div className="col pie-fin">
          <Link href="/es/legal/aviso-legal" prefetch={false}>Aviso Legal</Link><span>|</span>
          <Link href="/es/legal/politica-de-privacidad" prefetch={false}>Política de privacidad</Link><span>|</span>
          <Link href="/es/legal/politica-de-cookies" prefetch={false}>Política Cookies</Link><span>|</span>
          <Link href="/es/legal/sistema-interno-de-informacion" prefetch={false}>Sistema Interno de Información</Link><span>|</span>
          <div className="idioma">Idioma: <span className="language-options"><Link href="/es" prefetch={false} className="active">Español</Link><a href="https://www.sabseg.com/en/" lang="en">English</a></span></div>
        </div>
      </div></div></div>
    </footer>
  );
}
