import type { StorePolicies } from "@/shared/domain/types";

/**
 * «Información legal» para /contacto: quién vende (nombre, NIT, domicilio), como la
 * «información de contacto» de Shopify. Sin nombre ni domicilio no se muestra.
 */
export function LegalInfo({ policies }: { policies: StorePolicies | null }) {
  if (!policies || (!policies.ownerName && !policies.address)) return null;
  return (
    <section className="w-full space-y-1 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground">
      <h2 className="font-medium">Información legal</h2>
      {policies.ownerName && <p>{policies.ownerName}</p>}
      {policies.taxId && <p className="text-muted-foreground">NIT {policies.taxId}</p>}
      {policies.address && <p className="text-muted-foreground">{policies.address}</p>}
      <p className="pt-2 text-muted-foreground">
        Para un reclamo sobre un pedido, escríbenos por los medios de arriba con tu número de pedido.
      </p>
    </section>
  );
}
