import Link from "next/link";
import type { ReactNode } from "react";

interface SummaryListProps<T> {
  title: string;
  items: T[];
  empty: string;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Enlace «Ver todo» al pie. */
  href?: string;
}

export function SummaryList<T>({ title, items, empty, getKey, renderItem, href }: SummaryListProps<T>) {
  return (
    <section className="rounded-2xl border border-border bg-card">
      <h2 className="border-b border-border px-4 py-3 font-heading text-lg font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={getKey(item)} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
      {href && (
        <Link href={href} className="block border-t border-border px-4 py-2.5 text-xs text-primary hover:underline">
          Ver todo
        </Link>
      )}
    </section>
  );
}
