"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import {
  CONSULTATION_OCCASIONS,
  MAX_CONSULTATION_NAME,
  consultationLink,
  type ConsultationOccasion,
} from "../core/consultation";

interface ConsultationSectionProps {
  /** Número para asesorías (solo dígitos, con indicativo), de «Datos de la tienda» → «Portada». */
  phone: string;
}

/**
 * Consulta por asesoría de maquillaje: nada es obligatorio. La ocasión y el nombre solo
 * completan el mensaje; el botón abre WhatsApp hacia el número de Kristen. No guarda nada.
 */
export function ConsultationSection({ phone }: ConsultationSectionProps) {
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState<ConsultationOccasion | null>(null);
  const link = consultationLink(phone, name, occasion);

  return (
    <section aria-label="Asesoría de maquillaje" className="mx-auto w-full max-w-5xl px-4 py-12 md:px-8 md:py-16">
      <div className="grid items-center gap-6 rounded-3xl border border-border bg-muted/40 p-6 md:grid-cols-[1fr_1.1fr] md:gap-10 md:p-10">
        <div className="space-y-3">
          <p className="text-xs font-light tracking-[0.3em] text-muted-foreground uppercase">Asesoría</p>
          <h2 className="font-heading text-3xl leading-tight md:text-4xl">¿Tienes un evento en mente?</h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            Pregunta sin compromiso por una asesoría de maquillaje: te respondo por WhatsApp con precios y
            disponibilidad.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p id="consultation-occasion" className="mb-2 text-sm font-medium">
              ¿Para qué ocasión? <span className="font-normal text-muted-foreground">(opcional)</span>
            </p>
            <div role="group" aria-labelledby="consultation-occasion" className="flex flex-wrap gap-2">
              {CONSULTATION_OCCASIONS.map((o) => {
                const active = occasion === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOccasion(active ? null : o.id)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-accent",
                    )}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              aria-label="Tu nombre (opcional)"
              placeholder="Tu nombre (opcional)"
              autoComplete="given-name"
              maxLength={MAX_CONSULTATION_NAME}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 bg-background sm:flex-1"
            />
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Consultar por WhatsApp
            </a>
          </div>
          <p className="text-xs text-muted-foreground">Se abre un chat de WhatsApp. No se guarda ningún dato.</p>
        </div>
      </div>
    </section>
  );
}
