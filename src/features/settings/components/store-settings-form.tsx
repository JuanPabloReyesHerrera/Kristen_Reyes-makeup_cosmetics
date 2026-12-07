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
import { MAX_ABOUT_LENGTH, MAX_STORE_NAME_LENGTH } from "../core/settings";
import { DEFAULT_BRAND } from "../core/brand";
import { BRAND_IMAGE_RULES, checkBrandImage } from "../core/brand-image-rules";

const brandAccept = (kind: "logo" | "favicon") => BRAND_IMAGE_RULES[kind].types.join(",");
const checkLogo = (file: File) => checkBrandImage("logo", file);
const checkFavicon = (file: File) => checkBrandImage("favicon", file);
import { Textarea } from "@/shared/ui/textarea";
import { ImagePicker, type ImageDraft } from "@/shared/ui/image-picker";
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
  const [aboutImage, setAboutImage] = useState<ImageDraft>({ url: "" });
  const [storeName, setStoreName] = useState("");
  const [logoLight, setLogoLight] = useState<ImageDraft>({ url: "" });
  const [logoDark, setLogoDark] = useState<ImageDraft>({ url: "" });
  const [favicon, setFavicon] = useState<ImageDraft>({ url: "" });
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
        setStoreName(settings.storeName);
        setLogoLight({ url: settings.logoLight });
        setLogoDark({ url: settings.logoDark });
        setFavicon({ url: settings.favicon });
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
      storeName,
      logoLight: logoLight.url,
      logoDark: logoDark.url,
      favicon: favicon.url,
    };
    const error = validateSettings(draft);
    if (error) {
      setMessage({ type: "error", text: error });
      return;
    }
    setSaving(true);
    try {
      // Las fotos nuevas se suben ahora; las guardadas conservan su URL.
      const upload = (image: ImageDraft, folder: "about" | "brand") =>
        image.file ? uploadSiteImage(image.file, folder) : image.url;
      const [urls, aboutUrl, logoLightUrl, logoDarkUrl, faviconUrl] = await Promise.all([
        Promise.all(heroImages.map((image) => (image.file ? uploadSiteImage(image.file, "hero") : image.url))),
        upload(aboutImage, "about"),
        upload(logoLight, "brand"),
        upload(logoDark, "brand"),
        upload(favicon, "brand"),
      ]);
      const saved = await saveStoreSettingsAction({
        ...draft,
        heroImages: urls,
        aboutImage: aboutUrl,
        logoLight: logoLightUrl,
        logoDark: logoDarkUrl,
        favicon: faviconUrl,
      });
      setOrderWhatsapp(saved.orderWhatsapp);
      setHeroImages(saved.heroImages.map((url, index) => ({ id: `saved-${Date.now()}-${index}`, url })));
      setAboutImage({ url: saved.aboutImage });
      setStoreName(saved.storeName);
      setLogoLight({ url: saved.logoLight });
      setLogoDark({ url: saved.logoDark });
      setFavicon({ url: saved.favicon });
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
      <Section
        title="Marca"
        description="Nombre y logos de la tienda. Lo que dejes vacío usa el de siempre."
      >
        <div className="space-y-2">
          <Label htmlFor="settings-store-name">Nombre de la empresa</Label>
          <Input
            id="settings-store-name"
            placeholder={DEFAULT_BRAND.name}
            maxLength={MAX_STORE_NAME_LENGTH}
            value={storeName}
            disabled={disabled}
            onChange={(e) => changed(setStoreName)(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Sale en el pie de página, en el título de la pestaña y al compartir el enlace.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Logo (modo claro)</Label>
            <ImagePicker
              value={logoLight}
              onChange={changed(setLogoLight)}
              disabled={disabled}
              previewClassName="light h-16 w-32 border border-border bg-background object-contain p-2"
              accept={brandAccept("logo")}
              validate={checkLogo}
            />
          </div>
          <div className="space-y-2">
            <Label>Logo (modo oscuro)</Label>
            <ImagePicker
              value={logoDark}
              onChange={changed(setLogoDark)}
              disabled={disabled}
              previewClassName="dark h-16 w-32 border border-border bg-background object-contain p-2"
              accept={brandAccept("logo")}
              validate={checkLogo}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          PNG o WebP con fondo transparente, horizontal o cuadrado, de al menos 240 px de ancho y hasta 1 MB.
          Si solo subes el claro, se usa también en modo oscuro.
        </p>
        <div className="space-y-2">
          <Label>Ícono de la pestaña</Label>
          <ImagePicker
            value={favicon}
            onChange={changed(setFavicon)}
            disabled={disabled}
            previewClassName="h-16 w-16 border border-border object-contain p-1"
            accept={brandAccept("favicon")}
            validate={checkFavicon}
          />
          <p className="text-xs text-muted-foreground">
            PNG o WebP cuadrado, de al menos 64 px (mejor 512 × 512) y hasta 512 KB. El navegador puede tardar
            en mostrar el nuevo.
          </p>
        </div>
      </Section>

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
          <ImagePicker value={aboutImage} onChange={changed(setAboutImage)} disabled={disabled} />
        </div>
      </Section>

      {message && (
        <p className={message.type === "ok" ? "text-sm text-success" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}

      <Button type="submit" disabled={disabled}>
        {saving ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
