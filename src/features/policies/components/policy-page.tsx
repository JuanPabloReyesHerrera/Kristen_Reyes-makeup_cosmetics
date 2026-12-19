import Image from "next/image";
import type { ReactNode } from "react";
import type { PublishedPolicies } from "../core/policies";
import { PolicyText } from "./policy-text";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/La_Paz" }).format(
    new Date(iso),
  );

/** Quién es responsable de la tienda (nombre, NIT y domicilio). */
function OwnerBlock({ policies }: { policies: PublishedPolicies }) {
  if (!policies.ownerName && !policies.address) return null;
  return (
    <section className="space-y-1 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground">
      <h2 className="font-medium">Responsable</h2>
      {policies.ownerName && <p>{policies.ownerName}</p>}
      {policies.taxId && <p className="text-muted-foreground">NIT {policies.taxId}</p>}
      {policies.address && <p className="text-muted-foreground">{policies.address}</p>}
    </section>
  );
}

const Extra = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-4">
    <h2 className="pt-4 font-heading text-xl font-light tracking-wide">{title}</h2>
    {children}
  </section>
);

interface PolicyPageProps {
  title: string;
  text: string;
  policies: PublishedPolicies;
  /** Muestra el bloque del responsable (privacidad y términos). */
  showOwner?: boolean;
  /** Agrega «Formas de pago» y «Envíos» (términos). */
  showPaymentAndShipping?: boolean;
}

/** Página pública de una política (privacidad, términos o devoluciones). */
export function PolicyPage({ title, text, policies, showOwner, showPaymentAndShipping }: PolicyPageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-16 md:px-8 md:py-24">
      <header className="space-y-2">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-5xl">{title}</h1>
        {policies.updatedAt && (
          <p className="text-sm text-muted-foreground">Actualizado el {formatDate(policies.updatedAt)}</p>
        )}
      </header>
      {showOwner && <OwnerBlock policies={policies} />}
      <PolicyText text={text} />
      {showPaymentAndShipping && (policies.paymentText || policies.paymentQr) && (
        <Extra title="Formas de pago">
          {policies.paymentText && <PolicyText text={policies.paymentText} />}
          {policies.paymentQr && (
            <div className="relative aspect-square w-56 overflow-hidden light rounded-lg border border-border bg-background">
              <Image src={policies.paymentQr} alt="QR de pago" fill sizes="224px" className="object-contain p-2" />
            </div>
          )}
        </Extra>
      )}
      {showPaymentAndShipping && policies.shippingText && (
        <Extra title="Envíos">
          <PolicyText text={policies.shippingText} />
        </Extra>
      )}
    </main>
  );
}
