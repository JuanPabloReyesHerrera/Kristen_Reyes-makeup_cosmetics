"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { CurrencyCode } from "@/shared/domain/types";
import { CURRENCIES, DEFAULT_CURRENCY, formatMoney } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { getStoreSettingsAction, saveStoreSettingsAction } from "../providers/actions";
import { validateSettings } from "../core/settings";
import { uploadSiteImage } from "../core/upload-site-image";
import { MAX_ABOUT_LENGTH } from "../core/settings";
import { Textarea } from "@/shared/ui/textarea";
import { AboutImagePicker, type AboutImageDraft } from "./about-image-picker";
import { HeroImagesEditor, type HeroImageDraft } from "./hero-images-editor";

const Section = ({ title, description, children }: { title: string; description: string; children: ReactNode }) => (
  <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
    <div>
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {children}
  </section>
);

export function StoreSettingsForm() {
  const [orderWhatsapp, setOrderWhatsapp] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [heroImages, setHeroImages] = useState<HeroImageDraft[]>([]);
  const [aboutText, setAboutText] = useState("");
  const [aboutImage, setAboutImage] = useState<AboutImageDraft>({ url: "" });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    getStoreSettingsAction()
      .then((settings) => {
        setOrderWhatsapp(settings.orderWhatsapp);
        setCurrency(settings.currency);
        setHeroImages(settings.heroImages.map((url, index) => ({ id: `saved-${index}`, url })));
        setAboutText(settings.aboutText);
        setAboutImage({ url: settings.aboutImage });
      })
      .catch(() => setMessage({ type: "error", text: "No pudimos cargar los datos." }))
      .finally(() => setLoaded(true));
  }, []);

  const changed = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setMessage(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const draft = {
      orderWhatsapp,
      currency,
      heroImages: heroImages.map((image) => image.url),
      aboutText,
      aboutImage: aboutImage.url,
    };
    const error = validateSettings(draft);
    if (error) {
      setMessage({ type: "error", text: error });
      return;
    }
    setSaving(true);
    try {
      // Las fotos nuevas se suben ahora; las guardadas conservan su URL.
      const [urls, aboutUrl] = await Promise.all([
        Promise.all(heroImages.map((image) => (image.file ? uploadSiteImage(image.file, "hero") : image.url))),
        aboutImage.file ? uploadSiteImage(aboutImage.file, "about") : aboutImage.url,
      ]);
      const saved = await saveStoreSettingsAction({ ...draft, heroImages: urls, aboutImage: aboutUrl });
      setOrderWhatsapp(saved.orderWhatsapp);
      setHeroImages(saved.heroImages.map((url, index) => ({ id: `saved-${Date.now()}-${index}`, url })));
      setAboutImage({ url: saved.aboutImage });
      setMessage({ type: "ok", text: "Guardado. La tienda ya muestra estos cambios." });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "No se pudo guardar." });
    } finally {
      setSaving(false);
    }
  };

  const digits = orderWhatsapp.replace(/\D/g, "");
  const disabled = !loaded || saving;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <Section title="Pedidos por WhatsApp" description="Aquí llegan los pedidos del carrito.">
        <div className="space-y-2">
          <Label htmlFor="settings-whatsapp">Número de WhatsApp</Label>
          <Input
            id="settings-whatsapp"
            inputMode="tel"
            placeholder="591 71234567"
            value={orderWhatsapp}
            disabled={disabled}
            onChange={(e) => changed(setOrderWhatsapp)(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Con el indicativo del país (591 para Bolivia). Si lo dejas vacío, el carrito no permite pedir.
          </p>
          {digits.length >= 10 && (
            <a
              href={`https://wa.me/${digits}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs text-primary hover:underline"
            >
              Probar el enlace de WhatsApp
            </a>
          )}
        </div>
      </Section>

      <Section
        title="Moneda"
        description="Cómo se muestran los precios. No convierte valores: escribe los precios en esta moneda."
      >
        <div className="space-y-2">
          <Label htmlFor="settings-currency">Moneda de la tienda</Label>
          <Select value={currency} onValueChange={(v) => changed(setCurrency)(v as CurrencyCode)} disabled={disabled}>
            <SelectTrigger id="settings-currency" className="w-full sm:w-80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((option) => (
                <SelectItem key={option.code} value={option.code}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Ejemplo: {formatMoney(149.5, currency)}</p>
        </div>
      </Section>

      <Section
        title="Fotos de portada"
        description="El fondo de la página de inicio. Si no hay ninguna, se usan las fotos de siempre."
      >
        <HeroImagesEditor images={heroImages} onChange={changed(setHeroImages)} disabled={disabled} />
      </Section>

      <Section
        title="Sobre mí"
        description="Lo que se muestra en la página «Nosotros». Separa los párrafos con una línea en blanco."
      >
        <div className="space-y-2">
          <Label htmlFor="settings-about">Texto</Label>
          <Textarea
            id="settings-about"
            rows={8}
            maxLength={MAX_ABOUT_LENGTH}
            placeholder="Cuenta tu historia, tu experiencia como maquilladora y qué encontrarán en tu tienda."
            value={aboutText}
            disabled={disabled}
            onChange={(e) => changed(setAboutText)(e.target.value)}
          />
          <p className="text-right text-xs text-muted-foreground">
            {aboutText.length} / {MAX_ABOUT_LENGTH}
          </p>
        </div>
        <div className="space-y-2">
          <Label>Foto</Label>
          <AboutImagePicker value={aboutImage} onChange={changed(setAboutImage)} disabled={disabled} />
        </div>
      </Section>

      {message && (
        <p className={message.type === "ok" ? "text-sm text-emerald-600" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}

      <Button type="submit" disabled={disabled}>
        {saving ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
