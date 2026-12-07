"use client";

import type { FormEvent } from "react";
import type { CreateOrderInput } from "@/shared/domain/types";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import type { OrderFieldErrors } from "@/features/orders";

export type CheckoutValues = Omit<CreateOrderInput, "items" | "notes"> & { notes: string };

interface CheckoutFormProps {
  id: string;
  values: CheckoutValues;
  errors: OrderFieldErrors;
  disabled: boolean;
  onChange: (field: keyof CheckoutValues, value: string) => void;
  onSubmit: () => void;
  /** Campo trampa contra bots (va oculto; una persona no lo ve ni lo llena). */
  trap: string;
  onTrapChange: (value: string) => void;
}

/** Datos de entrega del pedido (presentacional). */
export function CheckoutForm({
  id,
  values,
  errors,
  disabled,
  onChange,
  onSubmit,
  trap,
  onTrapChange,
}: CheckoutFormProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  const field = (name: keyof CheckoutValues) => ({
    id: `checkout-${name}`,
    value: values[name],
    disabled,
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": errors[name] ? `checkout-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(name, e.target.value),
  });
  const error = (name: keyof CheckoutValues) =>
    errors[name] && (
      <p id={`checkout-${name}-error`} className="mt-1 text-xs text-destructive">
        {errors[name]}
      </p>
    );

  return (
    <form id={id} onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Trampa para bots: fuera de la vista, sin tabulación ni autocompletado. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Sitio web</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => onTrapChange(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="checkout-customerName" className="mb-1.5 block">
          Nombre
        </Label>
        <Input {...field("customerName")} autoComplete="name" placeholder="Tu nombre y apellido" />
        {error("customerName")}
      </div>
      <div>
        <Label htmlFor="checkout-customerPhone" className="mb-1.5 block">
          Teléfono (WhatsApp)
        </Label>
        <Input {...field("customerPhone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="Ej: 71234567" />
        {error("customerPhone")}
      </div>
      <div>
        <Label htmlFor="checkout-shippingAddress" className="mb-1.5 block">
          Dirección de entrega
        </Label>
        <Textarea
          {...field("shippingAddress")}
          rows={3}
          autoComplete="street-address"
          placeholder="Calle, número, zona y ciudad. Alguna referencia ayuda."
        />
        {error("shippingAddress")}
      </div>
      <div>
        <Label htmlFor="checkout-notes" className="mb-1.5 block">
          Nota (opcional)
        </Label>
        <Textarea {...field("notes")} rows={2} placeholder="Horario de entrega, tono preferido, etc." />
        {error("notes")}
      </div>
    </form>
  );
}
