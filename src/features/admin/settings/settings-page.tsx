import { StoreSettingsForm } from "@/features/settings";
import { MinMarginForm } from "@/features/profit";

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Datos de la tienda</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lo que ven tus clientas al hacer un pedido.
        </p>
      </div>
      <StoreSettingsForm />
      <MinMarginForm />
    </div>
  );
}
