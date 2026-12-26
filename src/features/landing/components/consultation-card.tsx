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

interface ConsultationCardProps {
  /** Número para asesorías (solo dígitos, con indicativo), de «Datos de la tienda» → «Portada». */
  phone: string;
}

/**
 * Tarjeta del hero para consultar por una asesoría de maquillaje: nada es obligatorio. La
 * ocasión y el nombre solo completan el mensaje; el botón abre WhatsApp hacia el número de
 * Kristen. No guarda nada. Va sobre las fotos, por eso lleva fondo propio casi opaco.
 */
export function ConsultationCard({ phone }: ConsultationCardProps) {
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState<ConsultationOccasion | null>(null);
  const link = consultationLink(phone, name, occasion);

  return (
    <section
      aria-label="Asesoría de maquillaje"
      className="mx-auto w-full max-w-md md:mr-0 md:max-w-lg mb-1 light"
    >
      <div className="space-y-5 rounded-3xl border border-border/25 bg-background/15 p-5 text-center text-foreground shadow-xl backdrop-blur-sm sm:p-6 md:p-8 md:text-left">
        <div className="space-y-2">
          {
            <p className="text-xs font-light tracking-[0.3em] text-muted uppercase">
              Asesoría
            </p>
          }
          <h2 className="font-heading text-2xl leading-tight md:text-3xl">
            ¿Tienes un evento en mente?
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Pregunta sin compromiso por una asesoría de maquillaje: te respondo
            por WhatsApp con precios y disponibilidad.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p id="consultation-occasion" className="mb-2 text-sm font-medium">
              ¿Para qué ocasión?{" "}
              <span className="font-normal text-muted">(opcional)</span>
            </p>
            <div
              role="group"
              aria-labelledby="consultation-occasion"
              className="flex flex-wrap justify-center gap-2 md:justify-start"
            >
              {CONSULTATION_OCCASIONS.map((o) => {
                const active = occasion === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOccasion(active ? null : o.id)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors md:px-3.5",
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
          <p className="text-xs text-muted">
            Se abre un chat de WhatsApp. No se guarda ningún dato.
          </p>
        </div>
      </div>
    </section>
  );
}
