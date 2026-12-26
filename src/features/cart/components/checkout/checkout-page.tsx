"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Order } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { useCurrency } from "@/shared/lib/currency-context";
import { DEFAULT_PHONE_COUNTRY, internationalPhone } from "@/shared/lib/phone";
import { citiesOf, createOrder, validateOrderInput, type OrderFieldErrors } from "@/features/orders";
import { buildOrderMessage, orderLink } from "../../core/order-message";
import { useHydrated } from "../../hooks/use-hydrated";
import { selectTotal, useCart } from "../../store/use-cart";
import { useOrderPhone } from "../order-phone-provider";
import { CheckoutForm, type CheckoutValues } from "./checkout-form";
import { PolicyConsent, type PolicyLink } from "./policy-consent";
import { OrderConfirmation } from "./order-confirmation";
import { OrderSummary } from "./order-summary";

const FORM_ID = "checkout-form";
const EMPTY: CheckoutValues = {
  customerName: "",
  customerPhone: "",
  phoneCountry: DEFAULT_PHONE_COUNTRY,
  shippingDepartment: "",
  shippingCity: "",
  shippingNeighborhood: "",
  shippingAddress: "",
  notes: "",
};

/**
 * Página de confirmación del pedido: datos de entrega + resumen. Al enviar se
 * registra el pedido (queda «Pendiente»), se vacía el carrito y se abre WhatsApp
 * con el mensaje y el número de pedido.
 */
export function CheckoutPage({ policies }: { policies: PolicyLink[] }) {
  const hydrated = useHydrated();
  const cartItems = useCart((s) => s.items);
  const cartTotal = useCart(selectTotal);
  const clear = useCart((s) => s.clear);
  const orderPhone = useOrderPhone();
  const currency = useCurrency();

  const [values, setValues] = useState<CheckoutValues>(EMPTY);
  const [errors, setErrors] = useState<OrderFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [trap, setTrap] = useState("");
  const [accepted, setAccepted] = useState(false);
  // Cuándo se abrió la página (para el tiempo mínimo de llenado).
  const openedAt = useRef<number | null>(null);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const [created, setCreated] = useState<{ order: Order; link: string; blocked: boolean } | null>(null);

  const items = hydrated ? cartItems : [];
  const hasPhone = orderPhone.replace(/\D/g, "").length > 0;

  if (created) {
    return <OrderConfirmation order={created.order} whatsappLink={created.link} popupBlocked={created.blocked} />;
  }

  if (!hydrated) return <div className="min-h-96" aria-busy />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-16 text-center">
        <h1 className="font-heading text-3xl font-light tracking-wide">Tu carrito está vacío</h1>
        <p className="text-muted-foreground">Agrega productos para hacer tu pedido.</p>
        <Button asChild>
          <Link href="/productos/catalogo">Ver catálogo</Link>
        </Button>
      </div>
    );
  }

  const handleChange = (field: keyof CheckoutValues, value: string) => {
    setValues((v) => {
      const next = { ...v, [field]: value };
      // Al cambiar de departamento, una ciudad sugerida del anterior ya no corresponde.
      if (field === "shippingDepartment" && citiesOf(v.shippingDepartment).includes(v.shippingCity)) next.shippingCity = "";
      return next;
    });
    // Cambiar el país también corrige el número: se borra su error.
    setErrors((e) => ({ ...e, [field === "phoneCountry" ? "customerPhone" : field]: undefined }));
  };

  const handleSubmit = async () => {
    const { phoneCountry, ...contact } = values;
    const input = {
      ...contact,
      // Se guarda con su código de país (p. ej. «+59171234567»).
      customerPhone: internationalPhone(phoneCountry, values.customerPhone),
      acceptsPolicies: accepted,
      items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
    };
    const nextErrors = validateOrderInput(input);
    setErrors(nextErrors);
    setFormError(nextErrors.items ?? null);
    if (Object.keys(nextErrors).length) return;

    // La ventana se abre ya (dentro del clic) para que el navegador no la bloquee;
    // cuando el pedido está registrado se le pone el enlace de WhatsApp.
    const win = window.open("", "_blank");
    if (win) win.opener = null;
    setSending(true);
    const guard = { website: trap, elapsedMs: Date.now() - (openedAt.current ?? Date.now()) };
    const result = await createOrder(input, guard).catch(() => ({
      ok: false as const,
      error: "No se pudo registrar el pedido. Revisa tu conexión e intenta de nuevo.",
    }));
    setSending(false);
    if (!result.ok) {
      win?.close();
      setFormError(result.error);
      return;
    }
    const link = orderLink(orderPhone, buildOrderMessage(result.order, currency));
    if (win) win.location.href = link;
    setCreated({ order: result.order, link, blocked: !win });
    clear();
  };

  return (
    <div className="space-y-10">
      <header className="space-y-2 text-center">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-5xl">Confirmar pedido</h1>
        <p className="text-sm text-muted-foreground">
          No se cobra nada en la página: el pago y la entrega se coordinan por WhatsApp.
        </p>
      </header>

      <div className="grid items-start gap-10 md:grid-cols-[3fr_2fr]">
        <section aria-label="Datos de entrega" className="space-y-4">
          <h2 className="font-heading text-xl font-light tracking-wide">Datos de entrega</h2>
          <CheckoutForm
            id={FORM_ID}
            values={values}
            errors={errors}
            disabled={sending}
            onChange={handleChange}
            onSubmit={handleSubmit}
            trap={trap}
            onTrapChange={setTrap}
          />
        </section>

        <OrderSummary
          lines={items.map((i) => ({ key: i.product.id, name: i.product.name, quantity: i.quantity, unitPrice: i.product.price }))}
          total={cartTotal}
        >
          <PolicyConsent
            checked={accepted}
            disabled={sending}
            links={policies}
            error={errors.acceptsPolicies}
            onChange={(value) => {
              setAccepted(value);
              setErrors((e) => ({ ...e, acceptsPolicies: undefined }));
            }}
          />
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          {!hasPhone && (
            <p role="alert" className="text-sm text-destructive">
              Los pedidos por WhatsApp no están disponibles en este momento.
            </p>
          )}
          <Button type="submit" form={FORM_ID} size="lg" className="w-full" disabled={sending || !hasPhone}>
            <MessageCircle className="mr-2 h-4 w-4" />
            {sending ? "Registrando pedido…" : "Realizar pedido por WhatsApp"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Se registrará tu pedido con un número y se abrirá WhatsApp para enviárselo a Kristen.
          </p>
        </OrderSummary>
      </div>
    </div>
  );
}
