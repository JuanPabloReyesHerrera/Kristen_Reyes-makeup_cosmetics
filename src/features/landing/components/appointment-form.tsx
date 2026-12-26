"use client";

import { useRef, useState, type FormEvent } from "react";
import { CalendarHeart } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  MAX_APPOINTMENT_NAME,
  appointmentLink,
  todayIso,
  validateAppointment,
} from "../core/appointment";

interface AppointmentFormProps {
  /** Número para citas (solo dígitos, con indicativo), de «Datos de la tienda» → «Portada». */
  phone: string;
}

/**
 * Formulario corto de la portada para pedir una cita de maquillaje: nombre y fecha.
 * No guarda nada: abre WhatsApp hacia el número de Kristen con la cita escrita.
 */
export function AppointmentForm({ phone }: AppointmentFormProps) {
  const dateRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentLink, setSentLink] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = validateAppointment(name, date, todayIso());
    setError(problem);
    if (problem) return;
    const link = appointmentLink(phone, name, date);
    window.open(link, "_blank", "noopener,noreferrer");
    // Por si el navegador bloqueó la pestaña: queda el enlace a mano.
    setSentLink(link);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Agendar cita de maquillaje"
      className="w-full max-w-2xl rounded-2xl border border-on-overlay/20 bg-overlay/45 p-3 text-on-overlay backdrop-blur-md md:p-4"
    >
      <p className="mb-2 flex items-center gap-2 text-xs font-light tracking-[0.2em] uppercase text-on-overlay/85">
        <CalendarHeart className="h-4 w-4" aria-hidden />
        Agenda tu cita de maquillaje
      </p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
        <Input
          aria-label="Tu nombre"
          placeholder="Tu nombre"
          autoComplete="given-name"
          maxLength={MAX_APPOINTMENT_NAME}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-10 border-transparent bg-background/90 text-foreground"
        />
        <Input
          ref={dateRef}
          type="date"
          aria-label="Fecha de la cita"
          value={date}
          // El mínimo se pone al tocar el campo (en el navegador), para no depender de la hora del servidor.
          onFocus={() => dateRef.current?.setAttribute("min", todayIso())}
          onChange={(e) => setDate(e.target.value)}
          className="h-10 border-transparent bg-background/90 text-foreground"
        />
        <Button
          type="submit"
          className="col-span-2 h-10 bg-background text-foreground hover:bg-background/90 md:col-span-1"
        >
          Agendar por WhatsApp
        </Button>
      </div>
      <p aria-live="polite" className="min-h-0 text-xs text-on-overlay/90 empty:hidden">
        {error ? (
          <span className="mt-2 block">{error}</span>
        ) : sentLink ? (
          <span className="mt-2 block">
            Te llevamos a WhatsApp con tu cita escrita.{" "}
            <a href={sentLink} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              Si no se abrió, toca aquí
            </a>
            .
          </span>
        ) : null}
      </p>
    </form>
  );
}
