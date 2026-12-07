-- Triggers que la base de producción ya tenía (creados a mano) y que faltaban
-- en las migraciones: con esto una base nueva queda igual.
-- updated_at automático + ventas y stock al confirmar/cancelar pedidos.

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;--> statement-breakpoint

CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();--> statement-breakpoint

CREATE TRIGGER orders_set_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();--> statement-breakpoint

-- Un pedido «cuenta» si está confirmado, enviado o entregado: al entrar se suman
-- ventas y se descuenta stock; al salir (cancelado o pendiente) se deshace.
-- Sin stock, products_count_check hace fallar el cambio de estado.
CREATE OR REPLACE FUNCTION public.sync_sale_count()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  was_counted boolean := OLD.status IN ('confirmed', 'shipped', 'delivered');
  is_counted  boolean := NEW.status IN ('confirmed', 'shipped', 'delivered');
BEGIN
  IF is_counted AND NOT was_counted THEN
    UPDATE "products" p
    SET    sale_count = p.sale_count + oi.qty,
           count      = p.count - oi.qty
    FROM   (SELECT product_id, sum(quantity) AS qty
            FROM "order_items" WHERE order_id = NEW.id GROUP BY product_id) oi
    WHERE  oi.product_id = p.id;
  ELSIF was_counted AND NOT is_counted THEN
    UPDATE "products" p
    SET    sale_count = GREATEST(0, p.sale_count - oi.qty),
           count      = p.count + oi.qty
    FROM   (SELECT product_id, sum(quantity) AS qty
            FROM "order_items" WHERE order_id = NEW.id GROUP BY product_id) oi
    WHERE  oi.product_id = p.id;
  END IF;
  RETURN NEW;
END;
$function$;--> statement-breakpoint

CREATE TRIGGER orders_sync_sale_count AFTER UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.sync_sale_count();
