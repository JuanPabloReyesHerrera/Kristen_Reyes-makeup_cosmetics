import { PoliciesForm } from "@/features/policies";

export function PoliciesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Políticas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Datos legales, pago, envíos y las páginas de privacidad, términos y devoluciones.
        </p>
      </div>
      <PoliciesForm />
    </div>
  );
}
