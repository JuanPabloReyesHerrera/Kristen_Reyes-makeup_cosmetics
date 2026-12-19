import Link from "next/link";

export interface PolicyLink {
  href: string;
  title: string;
}

interface PolicyConsentProps {
  checked: boolean;
  disabled: boolean;
  /** Políticas publicadas; sin ninguna, la casilla igual se pide. */
  links: PolicyLink[];
  error?: string;
  onChange: (checked: boolean) => void;
}

/** Casilla obligatoria de consentimiento para usar los datos del pedido (presentacional). */
export function PolicyConsent({ checked, disabled, links, error, onChange }: PolicyConsentProps) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-start gap-2.5 text-sm">
        <input
          id="checkout-acceptsPolicies"
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-primary"
          checked={checked}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? "checkout-acceptsPolicies-error" : undefined}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>Acepto que usen mis datos para registrar, coordinar y entregar mi pedido.</span>
      </label>
      {links.length > 0 && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 pl-6.5 text-xs">
          {links.map((link) => (
            <Link key={link.href} href={link.href} target="_blank" className="text-primary hover:underline">
              {link.title}
            </Link>
          ))}
        </p>
      )}
      {error && (
        <p id="checkout-acceptsPolicies-error" className="pl-6.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
