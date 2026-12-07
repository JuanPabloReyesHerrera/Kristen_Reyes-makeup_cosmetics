"use client";

import { useEffect, useState } from "react";
import { Inbox, Search } from "lucide-react";
import type { Order, OrderStatus } from "@/shared/domain/types";
import { Input } from "@/shared/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { cn } from "@/shared/lib/utils";
import { listOrders, matchesOrder, ORDER_STATUS_LABELS, ORDER_STATUSES, updateOrderStatus } from "@/features/orders";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderDetailSheet } from "./order-detail-sheet";

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo guardar. Intenta de nuevo.";

const shortDate = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type StatusFilter = OrderStatus | "all";
const FILTERS: StatusFilter[] = ["all", ...ORDER_STATUSES];

interface OrdersPageProps {
  /** WhatsApp de la tienda: da el código de país para escribirle a la clienta. */
  storeWhatsapp: string;
}

export function OrdersPage({ storeWhatsapp }: OrdersPageProps) {
  const formatPrice = useFormatPrice();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Se cargan todos y se filtran aquí: así los contadores de cada estado salen de una sola lectura.
  useEffect(() => {
    let cancelled = false;
    listOrders()
      .then((list) => !cancelled && setOrders(list))
      .catch(() => !cancelled && setError("No pudimos cargar los pedidos."));
    return () => {
      cancelled = true;
    };
  }, []);

  const all = orders ?? [];
  const visible = all.filter((o) => matchesOrder(o, { status, search }));
  const countFor = (s: StatusFilter) => (s === "all" ? all.length : all.filter((o) => o.status === s).length);

  const handleChangeStatus = async (order: Order, next: OrderStatus) => {
    try {
      const updated = await updateOrderStatus(order.id, next);
      setOrders((list) => list?.map((o) => (o.id === updated.id ? updated : o)) ?? null);
      setSelected(updated);
      return null;
    } catch (e) {
      return errorText(e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Pedidos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Los pedidos llegan como «Pendiente». Busca el número que te escribe la clienta y confírmalo.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="N.º de pedido, nombre o teléfono"
            aria-label="Buscar pedido"
            className="pl-9"
          />
        </div>
        <div role="tablist" aria-label="Estado" className="flex gap-1 overflow-x-auto">
          {FILTERS.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={status === s}
              onClick={() => setStatus(s)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs transition-colors",
                status === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {s === "all" ? "Todos" : ORDER_STATUS_LABELS[s]} ({countFor(s)})
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N.º</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Clienta</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders === null && !error && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                    Cargando pedidos…
                  </TableCell>
                </TableRow>
              )}
              {orders !== null && visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <Inbox className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {all.length === 0 ? "Todavía no hay pedidos." : "No hay pedidos con este filtro."}
                    </p>
                  </TableCell>
                </TableRow>
              )}
              {visible.map((order) => (
                <TableRow
                  key={order.id}
                  onClick={() => setSelected(order)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-medium tabular-nums">
                    <button type="button" className="hover:underline" onClick={() => setSelected(order)}>
                      #{order.number}
                    </button>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {shortDate.format(new Date(order.createdAt))}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium leading-tight">{order.customerName}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">{order.customerPhone}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {order.items.reduce((n, i) => n + i.quantity, 0)} u.
                  </TableCell>
                  <TableCell className="text-right text-sm tabular-nums">{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <OrderDetailSheet
        key={selected?.id ?? "none"}
        order={selected}
        storeWhatsapp={storeWhatsapp}
        onOpenChange={(open) => !open && setSelected(null)}
        onChangeStatus={handleChangeStatus}
      />
    </div>
  );
}
