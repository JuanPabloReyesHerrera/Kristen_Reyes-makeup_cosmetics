"use client";

import type { FormEvent } from "react";
import type { CreateOrderInput } from "@/shared/domain/types";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { NativeSelect } from "@/shared/ui/native-select";
import { PHONE_COUNTRIES } from "@/shared/lib/phone";
import { BOLIVIA_DEPARTMENTS, citiesOf, type OrderFieldErrors } from "@/features/orders";

/** Lo del formulario. `customerPhone` es lo que escribe la clienta; el código lo da `phoneCountry` (ISO). */
export type CheckoutValues = Required<Omit<CreateOrderInput, "items" | "acceptsPolicies">> & { phoneCountry: string };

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
  // El país del teléfono no tiene error propio: el error va en el número.
  const errorOf = (name: keyof CheckoutValues) => (name === "phoneCountry" ? undefined : errors[name]);
  const field = (name: keyof CheckoutValues) => ({
    id: `checkout-${name}`,
    value: values[name],
    disabled,
    "aria-invalid": Boolean(errorOf(name)) || undefined,
    "aria-describedby": errorOf(name) ? `checkout-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(name, e.target.value),
  });
  const error = (name: keyof CheckoutValues) =>
    errorOf(name) && (
      <p id={`checkout-${name}-error`} className="mt-1 text-xs text-destructive">
        {errorOf(name)}
      </p>
    );

  const cities = citiesOf(values.shippingDepartment);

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
        <div className="flex gap-2">
          <NativeSelect
            {...field("phoneCountry")}
            aria-label="Código de país"
            className="w-auto"
          >
            {PHONE_COUNTRIES.map((c) => (
              <option key={c.iso} value={c.iso} title={c.name}>
                {c.flag} +{c.dial}
              </option>
            ))}
          </NativeSelect>
          <div className="min-w-0 flex-1">
            <Input
              {...field("customerPhone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder={values.phoneCountry === "BO" ? "Ej: 71234567" : "Tu número, sin el código"}
            />
          </div>
        </div>
        {error("customerPhone")}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="checkout-shippingDepartment" className="mb-1.5 block">
            Departamento
          </Label>
          <NativeSelect {...field("shippingDepartment")} autoComplete="address-level1">
            <option value="" disabled>
              Elige uno
            </option>
            {BOLIVIA_DEPARTMENTS.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </NativeSelect>
          {error("shippingDepartment")}
        </div>
        <div>
          <Label htmlFor="checkout-shippingCity" className="mb-1.5 block">
            Ciudad
          </Label>
          {/* Sugiere las ciudades del departamento, pero se puede escribir cualquier otra. */}
          <Input
            {...field("shippingCity")}
            list="checkout-city-options"
            autoComplete="address-level2"
            placeholder={cities.length ? `Ej: ${cities[0]}` : "Tu ciudad o población"}
          />
          <datalist id="checkout-city-options">
            {cities.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
          {error("shippingCity")}
        </div>
      </div>
      <div>
        <Label htmlFor="checkout-shippingNeighborhood" className="mb-1.5 block">
          Barrio o zona (opcional)
        </Label>
        <Input
          {...field("shippingNeighborhood")}
          autoComplete="address-level3"
          placeholder="Ej: Equipetrol, Sopocachi, Cala Cala"
        />
        {error("shippingNeighborhood")}
      </div>
      <div>
        <Label htmlFor="checkout-shippingAddress" className="mb-1.5 block">
          Dirección de entrega
        </Label>
        <Textarea
          {...field("shippingAddress")}
          rows={3}
          autoComplete="street-address"
          placeholder="Calle o avenida, número y alguna referencia."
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
