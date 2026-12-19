"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import type { StorePolicies } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { ImagePicker, type ImageDraft } from "@/shared/ui/image-picker";
import { getPoliciesAction, savePoliciesAction } from "../providers/actions";
import { EMPTY_POLICIES, pickPolicies, PLACEHOLDER, POLICY_LIMITS, POLICY_PAGES, validatePolicies, type PolicyPageKey } from "../core/policies";
import { POLICY_TEMPLATES } from "../core/templates";
import { uploadPaymentQr } from "../core/upload-policy-image";

const Section = ({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) => (
  <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
    <div>
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {children}
  </section>
);

const FORMAT_HELP = "Separa los párrafos con una línea en blanco. «## » al inicio de una línea es un subtítulo y «- » un punto de lista.";

type TextKey = "paymentText" | "shippingText" | PolicyPageKey;

export function PoliciesForm() {
  const [policies, setPolicies] = useState<StorePolicies>(EMPTY_POLICIES);
  const [qr, setQr] = useState<ImageDraft>({ url: "" });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const load = (source: StorePolicies) => {
    const next = pickPolicies(source);
    setPolicies(next);
    setQr({ url: next.paymentQr });
  };

  useEffect(() => {
    getPoliciesAction()
      .then(load)
      .catch(() => setMessage({ type: "error", text: "No pudimos cargar las políticas." }))
      .finally(() => setLoaded(true));
  }, []);

  const set = (key: keyof StorePolicies, value: string) => {
    setPolicies((p) => ({ ...p, [key]: value }));
    setMessage(null);
  };

  const applyTemplate = (key: PolicyPageKey) => {
    if (policies[key].trim() && !window.confirm("¿Reemplazar el texto actual por el sugerido?")) return;
    set(key, POLICY_TEMPLATES[key]);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const draft = { ...policies, paymentQr: qr.url };
    const error = validatePolicies(draft);
    if (error) {
      setMessage({ type: "error", text: error });
      return;
    }
    setSaving(true);
    try {
      const paymentQr = qr.file ? await uploadPaymentQr(qr.file) : qr.url;
      load(await savePoliciesAction({ ...draft, paymentQr }));
      setMessage({ type: "ok", text: "Guardado. Las páginas con texto ya están publicadas." });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "No se pudo guardar." });
    } finally {
      setSaving(false);
    }
  };

  const disabled = !loaded || saving;

  const field = (key: "ownerName" | "taxId" | "address", label: string, placeholder: string, help?: string) => (
    <div className="space-y-2">
      <Label htmlFor={`policies-${key}`}>{label}</Label>
      <Input
        id={`policies-${key}`}
        maxLength={POLICY_LIMITS.short}
        placeholder={placeholder}
        value={policies[key]}
        disabled={disabled}
        onChange={(e) => set(key, e.target.value)}
      />
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );

  const textArea = (key: TextKey, label: string, rows: number, placeholder?: string) => {
    const pending = policies[key].match(PLACEHOLDER);
    return (
      <div className="space-y-2">
        <Label htmlFor={`policies-${key}`}>{label}</Label>
        <Textarea
          id={`policies-${key}`}
          rows={rows}
          maxLength={POLICY_LIMITS.text}
          placeholder={placeholder}
          value={policies[key]}
          disabled={disabled}
          aria-invalid={Boolean(pending) || undefined}
          onChange={(e) => set(key, e.target.value)}
        />
        {pending && <p className="text-xs text-destructive">Falta completar: {pending[0]}</p>}
      </div>
    );
  };

  const pageSection = (key: PolicyPageKey, description: string) => {
    const page = POLICY_PAGES.find((p) => p.key === key)!;
    const published = policies[key].trim().length > 0;
    return (
      <Section
        title={page.title}
        description={
          <>
            {description} {published ? "Publicada" : "Sin texto, la página no se publica"} en{" "}
            <Link href={page.href} target="_blank" className="text-primary hover:underline">
              {page.href}
              <ExternalLink className="ml-0.5 inline h-3 w-3" />
            </Link>
            .
          </>
        }
      >
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => applyTemplate(key)}>
          <FileText className="mr-1.5 h-4 w-4" />
          Usar texto sugerido
        </Button>
        {textArea(key, "Texto", 14)}
        <p className="text-xs text-muted-foreground">{FORMAT_HELP}</p>
      </Section>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <Section
        title="Responsable"
        description="Quién vende y cuida los datos de las clientas. Sale en la política de privacidad y en los términos."
      >
        {field("ownerName", "Nombre o razón social", "Kristen Reyes")}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("taxId", "NIT (opcional)", "1234567019")}
          {field("address", "Domicilio", "Calle, número, ciudad", "La ley pide publicar al menos el domicilio del responsable.")}
        </div>
      </Section>

      <Section title="Formas de pago" description="Sale en «Términos y condiciones». Pon los datos del QR o de la cuenta.">
        {textArea("paymentText", "Datos de pago", 5, "Pago por QR o transferencia.\nBanco …, cuenta …, a nombre de …")}
        <div className="space-y-2">
          <Label>QR de pago (opcional)</Label>
          <ImagePicker
            value={qr}
            onChange={(value) => {
              setQr(value);
              setMessage(null);
            }}
            disabled={disabled}
            previewClassName="h-32 w-32 object-contain"
          />
        </div>
      </Section>

      <Section title="Envíos" description="Sale en «Términos y condiciones»: costo, zonas, plazos y cómo se entrega.">
        {textArea("shippingText", "Condiciones de envío", 5, "Santa Cruz: entrega en 24 h …\nOtros departamentos: por encomienda …")}
      </Section>

      {pageSection("privacyText", "Qué datos se piden, para qué y qué derechos tiene la clienta.")}
      {pageSection("termsText", "Cómo funciona un pedido, precios y reclamos.")}
      {pageSection("returnsText", "Cuándo se cambia un producto y cómo se devuelve el dinero.")}

      <p className="text-xs text-muted-foreground">
        Los textos sugeridos siguen la Ley 453 y el D.S. 1793, pero no reemplazan la revisión de una persona abogada.
      </p>

      {message && (
        <p role={message.type === "error" ? "alert" : undefined} className={message.type === "ok" ? "text-sm text-success" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={disabled}>
        {saving ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
