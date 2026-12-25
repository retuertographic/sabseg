"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EMAIL, EMAIL_RRHH, mailtoUrl, whatsappUrl, withBase } from "@/lib/site";

type Values = Record<string, string>;
interface Field { name: string; label: string; type?: string; required?: boolean; autoComplete?: string; inputMode?: "numeric" | "tel" | "email" }

const LEAD: Field[] = [
  { name: "nombre", label: "Nombre", required: true, autoComplete: "given-name" },
  { name: "apellidos", label: "Apellidos", required: true, autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "telefono", label: "Teléfono", type: "tel", autoComplete: "tel" },
  { name: "cp", label: "Código Postal", required: true, autoComplete: "postal-code", inputMode: "numeric" },
];
const CV: Field[] = [LEAD[0], LEAD[1], LEAD[3], LEAD[2], { name: "posicion", label: "Tipo de Posición", required: true }, LEAD[4]];

function read(form: HTMLFormElement): Values {
  const out: Values = {};
  new FormData(form).forEach((v, k) => { if (typeof v === "string") out[k] = v.trim(); });
  return out;
}

function validate(v: Values, fields: Field[], needsType: boolean) {
  const e: Values = {};
  for (const f of fields) if (f.required && !v[f.name]) e[f.name] = "Este campo es obligatorio";
  if (v.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.email)) e.email = "Escribe un email válido";
  if (v.cp && !/^\d{4,5}(-\d{3})?$/.test(v.cp)) e.cp = "Escribe un código postal válido";
  if (needsType && !v.tipo) e.tipo = "Selecciona una opción";
  if (!v.privacidad) e.privacidad = "Debes aceptar la política de privacidad";
  return e;
}

function message(v: Values, product?: string) {
  return [
    `Hola SABSEG, soy ${v.nombre} ${v.apellidos}.`,
    product ? `Me interesa: ${product}.` : "Quiero más información.",
    v.tipo && `Soy: ${v.tipo}.`,
    v.posicion && `Posición que me interesa: ${v.posicion}.`,
    `Email: ${v.email}`,
    v.telefono && `Teléfono: ${v.telefono}`,
    `Código postal: ${v.cp}`,
    v.descripcion && `\n${v.descripcion}`,
    `\nAcepto recibir información comercial: ${v.comercial ? "sí" : "no"}.`,
  ].filter(Boolean).join("\n");
}

function useForm(fields: Field[], needsType: boolean, product?: string, cv = false) {
  const [errors, setErrors] = useState<Values>({});
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = read(form);
    if (values.website) return;
    const found = validate(values, fields, needsType);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    const channel = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    const text = message(values, product);
    if (cv) location.href = mailtoUrl(EMAIL_RRHH, `Candidatura: ${values.posicion}`, `${text}\n\n(Adjunta tu CV en PDF a este correo)`);
    else if (channel === "email") location.href = mailtoUrl(EMAIL, product ? `Consulta sobre ${product}` : "Consulta desde la web", text);
    else window.open(whatsappUrl(text), "_blank", "noopener");
    setSent(true);
  };
  return { errors, sent, submit };
}

function LegalText() {
  return (
    <p>
      <strong>Responsable:</strong> NEXT INSURANCE S.L. <strong>Finalidades:</strong> Para contactar y atender las consultas y solicitudes de información que nos remitas a través de los formularios habilitados en nuestra página web. Asimismo, siempre que nos consientas, para remitirte información comercial del Grupo Sabseg a través de nuestros canales de comunicación. <strong>Legitimación:</strong> Su consentimiento prestado. <strong>Destinatarios:</strong> Otras empresas del Grupo Sabseg que puedan asesorarte en base a tu solicitud. <strong>Derechos:</strong> Como titular de los datos, tienes derecho de acceso, rectificación, supresión, portabilidad, de limitación y oposición a su tratamiento, así como a no ser objeto de decisiones basadas únicamente en el tratamiento automatizado de sus datos, cuando procedan, pudiendo ejercitarlos dirigiéndote al correo electrónico <a href="mailto:rgpd.es@sabseg.com">rgpd.es@sabseg.com</a>. <strong>Información adicional:</strong> Puede consultar la información adicional y detallada sobre Protección de Datos en nuestra Web pinchando <Link href="/es/legal/politica-de-privacidad" prefetch={false}>aquí</Link>. Puede consultar el listado de sociedades que forman el Grupo Sabseg dentro del Aviso Legal.
    </p>
  );
}

function Fields({ id, fields, errors, needsType, starred }: { id: string; fields: Field[]; errors: Values; needsType: boolean; starred?: boolean }) {
  const err = (name: string) => ({ "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${id}-${name}-e` : undefined, className: errors[name] ? "error" : undefined });
  const label = (l: string, req?: boolean) => (starred ? <>{l}{req && "*"}</> : <>{l}: {req && <span>*</span>}</>);
  return (
    <>
      {fields.map((f) => (
        <div className="form-group" key={f.name}>
          <label htmlFor={`${id}-${f.name}`}>{label(f.label, f.required)}</label>
          <input id={`${id}-${f.name}`} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} inputMode={f.inputMode} aria-required={f.required} {...err(f.name)} />
          <div className="error-message" id={`${id}-${f.name}-e`}>{errors[f.name]}</div>
        </div>
      ))}
      {needsType && (
        <div className="form-group">
          <label htmlFor={`${id}-tipo`}>{label("Empresa o Particular", true)}</label>
          <select id={`${id}-tipo`} name="tipo" defaultValue="" aria-required {...err("tipo")}>
            <option value="" disabled>Selecciona una opción</option>
            <option value="Empresa">Empresa</option>
            <option value="Particular">Particular</option>
          </select>
          <div className="error-message" id={`${id}-tipo-e`}>{errors.tipo}</div>
        </div>
      )}
    </>
  );
}

function Checks({ id, errors, item }: { id: string; errors: Values; item: string }) {
  return (
    <>
      <div className={item}>
        <input type="checkbox" id={`${id}-priv`} name="privacidad" className={errors.privacidad ? "error" : undefined} aria-invalid={errors.privacidad ? true : undefined} />
        <label htmlFor={`${id}-priv`}>Acepto la <a href={withBase("/es/legal/politica-de-privacidad/")} target="_blank" rel="noopener">Política de privacidad</a></label>
      </div>
      {errors.privacidad && <div className="error-message">{errors.privacidad}</div>}
      <div className={item}>
        <input type="checkbox" id={`${id}-com`} name="comercial" />
        <label htmlFor={`${id}-com`}>Acepto recibir información comercial de Sabseg Group mediante correo electrónico</label>
      </div>
    </>
  );
}

const Honeypot = () => (
  <div className="hp-field" aria-hidden="true"><label>No rellenar<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
);
const SENT = "Hemos abierto el mensaje ya escrito. Solo tienes que pulsar «Enviar» para que nos llegue.";

export function ContactForm() {
  const id = useId();
  const { errors, sent, submit } = useForm(LEAD, true);
  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        <Fields id={id} fields={LEAD} errors={errors} needsType starred />
        <div className="form-group full"><label htmlFor={`${id}-d`}>Descripción</label><textarea id={`${id}-d`} name="descripcion" /></div>
      </div>
      <div className="legales-container">
        <div className="legales-texto"><LegalText /></div>
        <div className="checkboxes"><Checks id={id} errors={errors} item="check-item" /></div>
      </div>
      <div className="envio">
        <button type="submit" value="whatsapp" className="btn-enviar con-flecha"><span>Enviar por WhatsApp</span></button>
        <button type="submit" value="email" className="btn-email">Enviar por email</button>
      </div>
      <p className="envio-ok" role="status">{sent && SENT}</p>
      <Honeypot />
    </form>
  );
}

interface ModalProps { kind: "lead" | "cv"; title: string; product?: string }

/** Panel lateral que abren los botones «Solicitar información» (evento «sabseg:lead»). */
export function LeadModal(props: ModalProps) {
  const path = usePathname();
  return <LeadPanel key={path} {...props} />;
}

function LeadPanel({ kind, title, product }: ModalProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const id = useId();
  const cv = kind === "cv";
  const fields = cv ? CV : LEAD;
  const { errors, sent, submit } = useForm(fields, !cv, product, cv);

  useEffect(() => {
    const show = () => { last.current = document.activeElement as HTMLElement; setMounted(true); requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true))); };
    window.addEventListener("sabseg:lead", show);
    return () => window.removeEventListener("sabseg:lead", show);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => box.current?.querySelector<HTMLElement>("input")?.focus(), 60);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("button,a[href],input:not([tabindex='-1']),select,textarea")];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { clearTimeout(t); window.removeEventListener("keydown", key); document.documentElement.style.overflow = ""; last.current?.focus(); };
  }, [open]);

  if (!mounted) return null;
  return (
    <div className={`modal-overlay modal-overlay-prod${open ? " active" : ""}`} onClick={(e) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} ref={box}>
        <div className="modal-sup">
          <h2 id={`${id}-t`}>{title}</h2>
          <button type="button" className="cerrar-mod" aria-label="Cerrar" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/sabseg/cerrar.svg")} alt="" width={14} height={14} />
          </button>
        </div>
        <div className="modal-body">
          <div className="intro"><p>Si quieres más información, rellena el formulario{product ? " sobre este producto" : ""} y te contactaremos pronto. <br /><strong>Los campos con asterisco (*) son obligatorios.</strong></p></div>
          <form id={`${id}-f`} onSubmit={submit} noValidate>
            <Fields id={id} fields={fields} errors={errors} needsType={!cv} />
            <div className="form-group"><label htmlFor={`${id}-d`}>{cv ? "Cuéntanos sobre ti" : "Descripción"}</label><textarea id={`${id}-d`} name="descripcion" placeholder="Escribe tu comentario" /></div>
            <div className="txt-legal"><div className="formato"><LegalText /></div></div>
            <div className="checkarea"><Checks id={id} errors={errors} item="chekitem" /></div>
            <Honeypot />
          </form>
          <p className="envio-ok" role="status">{sent && SENT}</p>
        </div>
        <div className="modal-inf">
          <button type="submit" form={`${id}-f`} value={cv ? "email" : "whatsapp"}>{cv ? "Enviar por email con mi CV" : "Enviar por WhatsApp"}</button>
          {!cv && <button type="submit" form={`${id}-f`} value="email" className="secundario">Enviar por email</button>}
        </div>
      </div>
    </div>
  );
}
