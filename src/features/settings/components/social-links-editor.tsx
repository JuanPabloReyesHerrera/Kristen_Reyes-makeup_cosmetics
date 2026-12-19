"use client";

import { Plus, X } from "lucide-react";
import type { SocialPlatform } from "@/shared/domain/types";
import { SOCIAL_PLATFORMS, socialLabel, toSocialUrl } from "@/shared/lib/social";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { NativeSelect } from "@/shared/ui/native-select";
import { SocialIcon } from "@/shared/ui/social-icon";
import { MAX_SOCIAL_LINKS } from "../core/settings";

export interface SocialLinkDraft {
  id: string;
  platform: SocialPlatform;
  /** Lo que se escribe: usuario o enlace. Se convierte en enlace al guardar. */
  account: string;
  isPrimary: boolean;
}

interface SocialLinksEditorProps {
  links: SocialLinkDraft[];
  onChange: (links: SocialLinkDraft[]) => void;
  disabled?: boolean;
}

export function SocialLinksEditor({ links, onChange, disabled }: SocialLinksEditorProps) {
  const update = (id: string, patch: Partial<SocialLinkDraft>) =>
    onChange(links.map((link) => (link.id === id ? { ...link, ...patch } : link)));

  const add = () => {
    // Propone la primera red que aún no está; si ya están todas, Instagram.
    const unused = SOCIAL_PLATFORMS.find((p) => !links.some((link) => link.platform === p.id));
    onChange([
      ...links,
      { id: crypto.randomUUID(), platform: unused?.id ?? "instagram", account: "", isPrimary: !links.length },
    ]);
  };

  const remove = (id: string) => {
    const rest = links.filter((link) => link.id !== id);
    // Siempre queda una principal: si se quita, pasa a la primera.
    const hasPrimary = rest.some((link) => link.isPrimary);
    onChange(hasPrimary ? rest : rest.map((link, index) => ({ ...link, isPrimary: index === 0 })));
  };

  return (
    <div className="space-y-3">
      {links.length > 0 && (
        <ul className="space-y-2">
          {links.map((link, index) => {
            const info = SOCIAL_PLATFORMS.find((p) => p.id === link.platform);
            const url = toSocialUrl(link.platform, link.account);
            const invalid = !!link.account.trim() && !url;
            return (
              <li key={link.id} className="space-y-2 rounded-lg border border-border bg-background p-3">
                <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <SocialIcon platform={link.platform} className="size-5 shrink-0 text-muted-foreground" />
                  <div className="flex-1 sm:w-36 sm:flex-none">
                    <NativeSelect
                      aria-label={`Red social de la cuenta ${index + 1}`}
                      value={link.platform}
                      disabled={disabled}
                      onChange={(e) => update(link.id, { platform: e.target.value as SocialPlatform })}
                    >
                      {SOCIAL_PLATFORMS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <Input
                    aria-label={`Usuario o enlace de la cuenta ${index + 1}`}
                    aria-invalid={invalid}
                    className="order-last basis-full sm:order-none sm:flex-1 sm:basis-auto"
                    placeholder={info?.placeholder}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={link.account}
                    disabled={disabled}
                    onChange={(e) => update(link.id, { account: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Quitar la cuenta ${index + 1}`}
                    disabled={disabled}
                    onClick={() => remove(link.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="settings-primary-social"
                      className="size-4 accent-primary"
                      checked={link.isPrimary}
                      disabled={disabled}
                      onChange={() => onChange(links.map((l) => ({ ...l, isPrimary: l.id === link.id })))}
                    />
                    Principal para contacto
                  </label>
                  {url && (
                    <a href={url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                      Probar el enlace
                    </a>
                  )}
                  {invalid && (
                    <span className="text-destructive">
                      No parece una cuenta de {socialLabel(link.platform)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Button type="button" variant="outline" disabled={disabled || links.length >= MAX_SOCIAL_LINKS} onClick={add}>
        <Plus className="mr-1.5 h-4 w-4" />
        Agregar cuenta
      </Button>
      <p className="text-xs text-muted-foreground">
        Escribe el usuario o pega el enlace del perfil. Puedes tener varias cuentas de la misma red, hasta{" "}
        {MAX_SOCIAL_LINKS} en total. La principal se destaca en «Contacto» y sale primero en el pie de página.
      </p>
    </div>
  );
}
